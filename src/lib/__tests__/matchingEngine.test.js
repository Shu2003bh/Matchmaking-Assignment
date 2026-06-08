import { calculateCompatibility } from '../matchingEngine.js';

// Minimal mock customers for testing
const maleCustomer = {
  id: 'test-male',
  firstName: 'Arjun',
  lastName: 'Kapoor',
  gender: 'Male',
  dob: '1995-05-15',
  age: 31,
  height: 180,
  country: 'India',
  city: 'Bangalore',
  email: 'arjun@example.com',
  phone: '+91 99999 88888',
  undergradCollege: 'IIT Bombay',
  degree: 'B.Tech in Computer Science',
  company: 'Google',
  designation: 'Senior Software Engineer',
  incomeLPA: 35,
  siblings: '1 sister',
  familyValues: 'Moderate',
  languagesKnown: ['Hindi', 'English'],
  religion: 'Hindu',
  caste: 'Brahmin',
  openToRelocate: 'Depends',
  openToPets: true,
  wantChildren: 'Yes',
  smoking: 'Never',
  drinking: 'Socially',
  dietPreference: 'Vegetarian',
  hobbies: ['Squash', 'Reading'],
  interests: ['Tech', 'Investing'],
  personalityType: 'INTJ',
  workStyle: 'Hybrid',
  relationshipGoals: 'Marriage in 1-2 years',
  photoUrl: 'https://example.com/photo.jpg',
  preferredCities: ['Bangalore', 'Mumbai'],
  preferredAgeMin: 26,
  preferredAgeMax: 32,
  preferredEducation: 'Undergraduate',
  preferredProfession: ['Software Engineer', 'Product Manager'],
  preferredReligion: ['Hindu', 'Jain'],
  preferredLifestyle: ['Vegetarian'],
  status: 'Profile Verified'
};

const femaleCustomer = {
  id: 'test-female',
  firstName: 'Priya',
  lastName: 'Sharma',
  gender: 'Female',
  dob: '1998-08-20',
  age: 28,
  height: 165,
  country: 'India',
  city: 'Bangalore',
  email: 'priya@example.com',
  phone: '+91 99999 77777',
  undergradCollege: 'BITS Pilani',
  degree: 'B.Tech in Electronics',
  company: 'Microsoft',
  designation: 'Product Manager',
  incomeLPA: 28,
  siblings: '1 brother',
  familyValues: 'Moderate',
  languagesKnown: ['Hindi', 'English', 'Tamil'],
  religion: 'Hindu',
  caste: 'Brahmin',
  openToRelocate: 'Yes',
  openToPets: true,
  wantChildren: 'Yes',
  smoking: 'Never',
  drinking: 'Socially',
  dietPreference: 'Vegetarian',
  hobbies: ['Yoga', 'Painting'],
  interests: ['Design', 'Travel'],
  personalityType: 'ENFP',
  workStyle: 'Remote',
  relationshipGoals: 'Marriage in 1-2 years',
  photoUrl: 'https://example.com/photo2.jpg',
  preferredCities: ['Bangalore', 'Delhi'],
  preferredAgeMin: 28,
  preferredAgeMax: 35,
  preferredEducation: 'Undergraduate',
  preferredProfession: ['Software Engineer', 'Management Consultant'],
  preferredReligion: ['Hindu'],
  preferredLifestyle: ['Vegetarian'],
  status: 'Profile Verified'
};

const anotherMaleCustomer = { ...maleCustomer, id: 'test-male-2' };

function runTests() {
  console.log('--- STARTING MATCHING ENGINE TESTS (JS) ---');

  // Test 1: Same Gender Matching
  console.log('\nTest 1: Same gender compatibility (should be 0)');
  const sameGenderResult = calculateCompatibility(maleCustomer, anotherMaleCustomer);
  console.log('Result Score:', sameGenderResult.score);
  if (sameGenderResult.score !== 0) {
    console.error('FAIL: Same gender score should be 0!');
    process.exit(1);
  }
  console.log('PASS');

  // Test 2: Standard matching between Male and Female
  console.log('\nTest 2: High match male & female (same city, same values, similar incomes)');
  const result = calculateCompatibility(maleCustomer, femaleCustomer);
  console.log('Result Score:', result.score);
  console.log('Breakdown:', JSON.stringify(result.breakdown, null, 2));

  if (result.score < 80) {
    console.error('FAIL: Expected high compatibility (>80)');
    process.exit(1);
  }
  console.log('PASS');

  // Test 3: Weight validation
  console.log('\nTest 3: Weight summation verification');
  const { age, lifestyle, values, career, location, familyGoals } = result.breakdown;
  const expectedWeightedScore = Math.round(
    age * 0.20 +
    lifestyle * 0.15 +
    values * 0.20 +
    career * 0.15 +
    location * 0.10 +
    familyGoals * 0.20
  );
  console.log(`Computed Weighted Score: ${expectedWeightedScore}, Actual Returned Score: ${result.score}`);
  if (Math.abs(result.score - expectedWeightedScore) > 1) {
    console.error('FAIL: Score is not matching the weighted sum of breakdown factors!');
    process.exit(1);
  }
  console.log('PASS');

  console.log('\n--- ALL TESTS COMPLETED SUCCESSFULLY! ---');
}

runTests();
