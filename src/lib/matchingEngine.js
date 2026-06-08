export function calculateCompatibility(c1, c2) {
  // If same gender, return 0 compatibility
  if (c1.gender === c2.gender) {
    return {
      score: 0,
      breakdown: { age: 0, lifestyle: 0, values: 0, career: 0, location: 0, familyGoals: 0 }
    };
  }

  const male = c1.gender === 'Male' ? c1 : c2;
  const female = c1.gender === 'Female' ? c1 : c2;

  // 1. Age Compatibility (20%)
  const ageScore = calculateAgeScore(male, female);

  // 2. Lifestyle Compatibility (15%)
  const lifestyleScore = calculateLifestyleScore(male, female);

  // 3. Values Alignment (20%)
  const valuesScore = calculateValuesScore(male, female);

  // 4. Career Compatibility (15%)
  const careerScore = calculateCareerScore(male, female);

  // 5. Location Preference (10%)
  const locationScore = calculateLocationScore(male, female);

  // 6. Family Goals / Children (20%)
  const familyGoalsScore = calculateFamilyGoalsScore(male, female);

  // Weighted total
  const weightedScore = Math.round(
    ageScore * 0.20 +
    lifestyleScore * 0.15 +
    valuesScore * 0.20 +
    careerScore * 0.15 +
    locationScore * 0.10 +
    familyGoalsScore * 0.20
  );

  return {
    score: Math.min(100, Math.max(0, weightedScore)),
    breakdown: {
      age: Math.round(ageScore),
      lifestyle: Math.round(lifestyleScore),
      values: Math.round(valuesScore),
      career: Math.round(careerScore),
      location: Math.round(locationScore),
      familyGoals: Math.round(familyGoalsScore)
    }
  };
}

// Age compatibility: Males prefer younger, Females prefer older/equal age.
function calculateAgeScore(male, female) {
  let malePrefScore = 100;
  if (female.age < male.preferredAgeMin) {
    malePrefScore = Math.max(0, 100 - (male.preferredAgeMin - female.age) * 10);
  } else if (female.age > male.preferredAgeMax) {
    malePrefScore = Math.max(0, 100 - (female.age - male.preferredAgeMax) * 10);
  }
  
  if (female.age > male.age) {
    malePrefScore = Math.max(40, malePrefScore - (female.age - male.age) * 8);
  }

  let femalePrefScore = 100;
  if (male.age < female.preferredAgeMin) {
    femalePrefScore = Math.max(0, 100 - (female.preferredAgeMin - male.age) * 10);
  } else if (male.age > female.preferredAgeMax) {
    femalePrefScore = Math.max(0, 100 - (male.age - female.preferredAgeMax) * 10);
  }

  if (male.age < female.age) {
    femalePrefScore = Math.max(40, femalePrefScore - (female.age - male.age) * 8);
  }

  return (malePrefScore + femalePrefScore) / 2;
}

// Lifestyle: Diet, Smoking, Drinking, Pets, Height
function calculateLifestyleScore(male, female) {
  let score = 0;
  let factors = 0;

  // Diet Preference
  factors++;
  if (male.dietPreference === female.dietPreference) {
    score += 100;
  } else {
    if (
      (male.dietPreference === 'Vegetarian' && female.dietPreference === 'Eggetarian') ||
      (male.dietPreference === 'Eggetarian' && female.dietPreference === 'Vegetarian')
    ) {
      score += 80;
    } else if (
      male.dietPreference === 'Non-Vegetarian' ||
      female.dietPreference === 'Non-Vegetarian'
    ) {
      score += 50;
    } else {
      score += 30;
    }
  }

  // Smoking
  factors++;
  if (male.smoking === female.smoking) {
    score += 100;
  } else if (male.smoking === 'Never' && female.smoking === 'Regularly' || male.smoking === 'Regularly' && female.smoking === 'Never') {
    score += 20;
  } else {
    score += 65;
  }

  // Drinking
  factors++;
  if (male.drinking === female.drinking) {
    score += 100;
  } else if (male.drinking === 'Never' && female.drinking === 'Regularly' || male.drinking === 'Regularly' && female.drinking === 'Never') {
    score += 30;
  } else {
    score += 70;
  }

  // Pets
  factors++;
  if (male.openToPets === female.openToPets) {
    score += 100;
  } else {
    score += 60;
  }

  // Male priority: Shorter height partner.
  factors++;
  if (male.height > female.height) {
    score += 100;
  } else {
    const diff = female.height - male.height;
    score += Math.max(40, 100 - diff * 8);
  }

  return score / factors;
}

// Values Alignment: Religion, Caste, Family Values
function calculateValuesScore(male, female) {
  let score = 0;

  // Religion
  let religionScore = 0;
  if (male.religion === female.religion) {
    religionScore = 100;
  } else {
    const maleOpen = male.preferredReligion.includes(female.religion) || male.preferredReligion.includes('Any') || male.preferredReligion.includes('Open to All');
    const femaleOpen = female.preferredReligion.includes(male.religion) || female.preferredReligion.includes('Any') || female.preferredReligion.includes('Open to All');
    if (maleOpen && femaleOpen) {
      religionScore = 80;
    } else if (maleOpen || femaleOpen) {
      religionScore = 40;
    } else {
      religionScore = 10;
    }
  }

  // Caste
  let casteScore = 0;
  if (male.caste === female.caste || male.caste === 'Open to All' || female.caste === 'Open to All') {
    casteScore = 100;
  } else {
    casteScore = 40;
  }

  // Family Values
  let valuesScore = 0;
  const valuesMap = { Liberal: 1, Moderate: 2, Conservative: 3, Orthodox: 4 };
  const v1 = valuesMap[male.familyValues];
  const v2 = valuesMap[female.familyValues];
  const diff = Math.abs(v1 - v2);
  
  if (diff === 0) valuesScore = 100;
  else if (diff === 1) valuesScore = 75;
  else if (diff === 2) valuesScore = 45;
  else valuesScore = 15;

  return religionScore * 0.4 + casteScore * 0.3 + valuesScore * 0.3;
}

// Career: Income preference, Profession, Education level
function calculateCareerScore(male, female) {
  let score = 0;
  let factors = 0;

  // 1. Income matching
  factors++;
  let incomeScore = 100;
  
  let maleIncomePrefScore = 100;
  if (female.incomeLPA > male.incomeLPA) {
    const diffRatio = (female.incomeLPA - male.incomeLPA) / male.incomeLPA;
    maleIncomePrefScore = Math.max(50, 100 - diffRatio * 50);
  }

  let femaleIncomePrefScore = 100;
  if (male.incomeLPA < female.incomeLPA) {
    const diffRatio = (female.incomeLPA - male.incomeLPA) / female.incomeLPA;
    femaleIncomePrefScore = Math.max(30, 100 - diffRatio * 100);
  }

  incomeScore = (maleIncomePrefScore + femaleIncomePrefScore) / 2;
  score += incomeScore;

  // 2. Profession alignment
  factors++;
  let professionScore = 50;
  const malePrefProf = male.preferredProfession;
  const femalePrefProf = female.preferredProfession;

  const femaleProfOk = malePrefProf.includes(female.designation) || malePrefProf.some(p => female.designation.includes(p)) || malePrefProf.includes('Any');
  const maleProfOk = femalePrefProf.includes(male.designation) || femalePrefProf.some(p => male.designation.includes(p)) || femalePrefProf.includes('Any');

  if (femaleProfOk && maleProfOk) {
    professionScore = 100;
  } else if (femaleProfOk || maleProfOk) {
    professionScore = 75;
  } else {
    const isTechMale = male.designation.toLowerCase().includes('software') || male.designation.toLowerCase().includes('tech') || male.designation.toLowerCase().includes('product') || male.designation.toLowerCase().includes('data');
    const isTechFemale = female.designation.toLowerCase().includes('software') || female.designation.toLowerCase().includes('tech') || female.designation.toLowerCase().includes('product') || female.designation.toLowerCase().includes('data');
    if (isTechMale && isTechFemale) {
      professionScore = 85;
    }
  }
  score += professionScore;

  // 3. Education alignment
  factors++;
  let educationScore = 70;
  if (male.degree.includes('B.Tech') && female.degree.includes('B.Tech') || male.degree.includes('MBA') && female.degree.includes('MBA')) {
    educationScore = 100;
  } else if (
    (male.degree.includes('MBA') || male.degree.includes('M.S.') || male.degree.includes('M.D.')) && 
    (female.degree.includes('MBA') || female.degree.includes('M.S.') || female.degree.includes('M.D.'))
  ) {
    educationScore = 90;
  }
  score += educationScore;

  return score / factors;
}

// Location Compatibility: City match + Relocation preferences
function calculateLocationScore(male, female) {
  if (male.city === female.city) {
    return 100;
  }

  const maleReloc = male.openToRelocate;
  const femaleReloc = female.openToRelocate;

  const malePrefCities = male.preferredCities;
  const femalePrefCities = female.preferredCities;
  const maleOpenToFemaleCity = malePrefCities.includes(female.city) || malePrefCities.includes('Any');
  const femaleOpenToMaleCity = femalePrefCities.includes(male.city) || femalePrefCities.includes('Any');

  if (maleReloc === 'Yes' && femaleReloc === 'Yes') {
    return maleOpenToFemaleCity || femaleOpenToMaleCity ? 90 : 80;
  }
  if (maleReloc === 'No' && femaleReloc === 'No') {
    return 15;
  }
  
  if ((maleReloc === 'No' && femaleReloc === 'Yes' && femaleOpenToMaleCity) || 
      (femaleReloc === 'No' && maleReloc === 'Yes' && maleOpenToFemaleCity)) {
    return 80;
  }

  if (maleReloc === 'Depends' || femaleReloc === 'Depends') {
    return 60;
  }

  return 40;
}

// Family Goals: Matching child preferences
function calculateFamilyGoalsScore(male, female) {
  const maleWant = male.wantChildren;
  const femaleWant = female.wantChildren;

  if (maleWant === 'Yes' && femaleWant === 'Yes') {
    return 100;
  }
  if (maleWant === 'No' && femaleWant === 'No') {
    return 100;
  }
  if (maleWant === 'Undecided' && femaleWant === 'Undecided') {
    return 70;
  }
  if ((maleWant === 'Yes' && femaleWant === 'No') || (maleWant === 'No' && femaleWant === 'Yes')) {
    return 0;
  }
  
  return 60;
}
