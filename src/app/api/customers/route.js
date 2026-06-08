import { NextResponse } from 'next/server';
import { getCustomers } from '../../../lib/db.js';
import { parseNaturalLanguageSearch } from '../../../lib/openai.js';

export async function GET(request) {
  try {
    const searchParams = request.nextUrl.searchParams;
    let customers = getCustomers();

    const nlpSearch = searchParams.get('nlpSearch');
    let nlpFilters = {};
    if (nlpSearch && nlpSearch.trim().length > 0) {
      nlpFilters = await parseNaturalLanguageSearch(nlpSearch);
    }

    const getParamVal = (key) => {
      const queryVal = searchParams.get(key);
      if (queryVal !== null) return queryVal;
      
      const nlpVal = nlpFilters[key];
      if (nlpVal !== undefined) return String(nlpVal);
      
      return null;
    };

    const search = searchParams.get('search')?.toLowerCase() || '';
    const status = searchParams.get('status');

    const ageMin = getParamVal('ageMin') ? parseInt(getParamVal('ageMin')) : (nlpFilters.ageMin || undefined);
    const ageMax = getParamVal('ageMax') ? parseInt(getParamVal('ageMax')) : (nlpFilters.ageMax || undefined);
    const incomeMin = getParamVal('incomeMin') ? parseInt(getParamVal('incomeMin')) : (nlpFilters.incomeMin || undefined);
    const incomeMax = getParamVal('incomeMax') ? parseInt(getParamVal('incomeMax')) : (nlpFilters.incomeMax || undefined);

    const religion = getParamVal('religion');
    const caste = getParamVal('caste');
    const city = getParamVal('city');
    const education = getParamVal('education');
    const profession = getParamVal('profession');
    const relocate = getParamVal('relocate');
    const children = getParamVal('children');
    const sort = searchParams.get('sort') || '';

    if (search) {
      customers = customers.filter(
        (c) =>
          c.firstName.toLowerCase().includes(search) ||
          c.lastName.toLowerCase().includes(search) ||
          `${c.firstName} ${c.lastName}`.toLowerCase().includes(search)
      );
    }

    if (status) {
      customers = customers.filter((c) => c.status === status);
    }

    if (ageMin !== undefined) {
      customers = customers.filter((c) => c.age >= ageMin);
    }
    if (ageMax !== undefined) {
      customers = customers.filter((c) => c.age <= ageMax);
    }

    if (incomeMin !== undefined) {
      customers = customers.filter((c) => c.incomeLPA >= incomeMin);
    }
    if (incomeMax !== undefined) {
      customers = customers.filter((c) => c.incomeLPA <= incomeMax);
    }

    if (religion && religion !== 'Any' && religion !== 'All') {
      customers = customers.filter((c) => c.religion.toLowerCase() === religion.toLowerCase());
    }

    if (caste && caste !== 'Any' && caste !== 'All') {
      customers = customers.filter((c) => c.caste.toLowerCase().includes(caste.toLowerCase()));
    }

    if (city && city !== 'Any' && city !== 'All') {
      customers = customers.filter((c) => c.city.toLowerCase() === city.toLowerCase());
    }

    if (education && education !== 'Any') {
      customers = customers.filter(
        (c) =>
          c.degree.toLowerCase().includes(education.toLowerCase()) ||
          c.undergradCollege.toLowerCase().includes(education.toLowerCase())
      );
    }

    if (profession && profession !== 'Any') {
      customers = customers.filter((c) => c.designation.toLowerCase().includes(profession.toLowerCase()));
    }

    if (relocate && relocate !== 'Any') {
      customers = customers.filter((c) => c.openToRelocate === relocate);
    }

    if (children && children !== 'Any') {
      customers = customers.filter((c) => c.wantChildren === children);
    }

    if (sort === 'ageAsc') {
      customers.sort((a, b) => a.age - b.age);
    } else if (sort === 'ageDesc') {
      customers.sort((a, b) => b.age - a.age);
    } else if (sort === 'incomeAsc') {
      customers.sort((a, b) => a.incomeLPA - b.incomeLPA);
    } else if (sort === 'incomeDesc') {
      customers.sort((a, b) => b.incomeLPA - a.incomeLPA);
    } else if (sort === 'nameAsc') {
      customers.sort((a, b) => `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`));
    } else if (sort === 'nameDesc') {
      customers.sort((a, b) => `${b.firstName} ${b.lastName}`.localeCompare(`${a.firstName} ${a.lastName}`));
    }

    return NextResponse.json({
      success: true,
      count: customers.length,
      customers,
      nlpApplied: Object.keys(nlpFilters).length > 0,
      nlpFilters
    });
  } catch (error) {
    console.error('Error fetching customers:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch customers' }, { status: 500 });
  }
}
