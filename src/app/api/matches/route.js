import { NextResponse } from 'next/server';
import { getCustomerById, getCustomers, addIntroduction } from '../../../lib/db.js';
import { calculateCompatibility } from '../../../lib/matchingEngine.js';
import { generateCompatibilityExplanation, generateMatchIntroduction } from '../../../lib/openai.js';

export async function GET(request) {
  try {
    const customerId = request.nextUrl.searchParams.get('customerId');
    if (!customerId) {
      return NextResponse.json({ success: false, message: 'customerId is required' }, { status: 400 });
    }

    const customer = getCustomerById(customerId);
    if (!customer) {
      return NextResponse.json({ success: false, message: 'Customer not found' }, { status: 404 });
    }

    const allCustomers = getCustomers();
    const candidates = allCustomers.filter((c) => c.gender !== customer.gender);

    const matches = candidates.map((candidate) => {
      const compatibility = calculateCompatibility(customer, candidate);
      const localExplanation = calculateCompatibilityExplanationLocal(customer, candidate, compatibility.score);

      return {
        profile: candidate,
        compatibilityScore: compatibility.score,
        breakdown: compatibility.breakdown,
        aiExplanation: localExplanation,
      };
    });

    const top10 = matches
      .sort((a, b) => b.compatibilityScore - a.compatibilityScore)
      .slice(0, 10);

    return NextResponse.json({ success: true, matches: top10 });
  } catch (error) {
    console.error('Error calculating match recommendations:', error);
    return NextResponse.json({ success: false, message: 'Failed to calculate recommendations' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { action, customerId, matchCustomerId } = body;

    if (!customerId || !matchCustomerId) {
      return NextResponse.json({ success: false, message: 'customerId and matchCustomerId are required' }, { status: 400 });
    }

    const customer = getCustomerById(customerId);
    const matchCustomer = getCustomerById(matchCustomerId);

    if (!customer || !matchCustomer) {
      return NextResponse.json({ success: false, message: 'Customer(s) not found' }, { status: 404 });
    }

    if (action === 'explain') {
      const compatibility = calculateCompatibility(customer, matchCustomer);
      const explanation = await generateCompatibilityExplanation(customer, matchCustomer, compatibility);
      return NextResponse.json({ success: true, aiExplanation: explanation });
    }

    if (action === 'generate-intro') {
      const introduction = await generateMatchIntroduction(matchCustomer, customer);
      return NextResponse.json({ success: true, aiIntroduction: introduction });
    }

    if (action === 'send') {
      const { compatibilityScore, aiExplanation, aiIntroduction } = body;
      
      if (compatibilityScore === undefined || !aiExplanation || !aiIntroduction) {
        return NextResponse.json({ success: false, message: 'Missing sent details' }, { status: 400 });
      }

      const intro = addIntroduction(
        customerId,
        matchCustomerId,
        compatibilityScore,
        aiExplanation,
        aiIntroduction
      );

      return NextResponse.json({ success: true, introduction: intro });
    }

    return NextResponse.json({ success: false, message: `Invalid action: ${action}` }, { status: 400 });
  } catch (error) {
    console.error('Error processing match action:', error);
    return NextResponse.json({ success: false, message: 'Failed to process match action' }, { status: 500 });
  }
}

function calculateCompatibilityExplanationLocal(c1, c2, score) {
  const isTech1 = c1.designation.toLowerCase().includes('software') || c1.designation.toLowerCase().includes('tech') || c1.designation.toLowerCase().includes('product') || c1.designation.toLowerCase().includes('data');
  const isTech2 = c2.designation.toLowerCase().includes('software') || c2.designation.toLowerCase().includes('tech') || c2.designation.toLowerCase().includes('product') || c2.designation.toLowerCase().includes('data');
  
  const sectorPhrase = (isTech1 && isTech2)
    ? 'Both share a professional background in the technology sector.'
    : `They have aligned professional backgrounds (working as ${c1.designation} and ${c2.designation}).`;

  if (score >= 85) {
    return `High Compatibility (${score}%). Both individuals reside in ${c1.city === c2.city ? c1.city : 'top tier cities'}, share a ${c1.familyValues.toLowerCase()} family values background, and have matching child expectations. ${sectorPhrase}`;
  } else if (score >= 70) {
    return `Moderate Compatibility (${score}%). Aligned on family values (${c1.familyValues}) and core lifestyle preferences. ${c1.city === c2.city ? `Both are based in ${c1.city}, offering location convenience.` : 'Both express openness or flexibility regarding relocation.'}`;
  } else {
    return `Fair Compatibility (${score}%). Shares common cultural values with minor differences in lifestyle choices or location. A suitable candidate for introduction based on overall value alignments.`;
  }
}
