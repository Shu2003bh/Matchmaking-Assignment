import { seedCustomers } from '../src/lib/db.js';

const CITIES = ['Bangalore', 'Mumbai', 'Delhi NCR', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata', 'Gurgaon', 'Noida', 'Ahmedabad'];

const MALE_FIRST_NAMES = [
  'Aarav', 'Vihaan', 'Aditya', 'Arjun', 'Reyansh', 'Muhammad', 'Sai', 'Krishna', 'Ishaan', 'Shaurya',
  'Aryan', 'Kabir', 'Rohan', 'Aniket', 'Rahul', 'Dev', 'Sameer', 'Vikram', 'Rishi', 'Karan',
  'Amit', 'Deepak', 'Sanjay', 'Manish', 'Piyush', 'Varun', 'Alok', 'Abhishek', 'Gaurav', 'Siddharth',
  'Mayank', 'Harsh', 'Tushar', 'Pranav', 'Nikhil', 'Yash', 'Kunal', 'Ayush', 'Ritik', 'Shreyas',
  'Tanmay', 'Akash', 'Vivek', 'Rajat', 'Pratyush', 'Neel', 'Udit', 'Chinmay', 'Jatin', 'Raman',
  'Kartik', 'Ashwin', 'Madhav', 'Raghav', 'Tarun'
];

const FEMALE_FIRST_NAMES = [
  'Aanya', 'Diya', 'Saanvi', 'Ananya', 'Aadhya', 'Pari', 'Anika', 'Ira', 'Avani', 'Prisha',
  'Riya', 'Shreya', 'Sneha', 'Neha', 'Priya', 'Aditi', 'Kavya', 'Divya', 'Pooja', 'Deepika',
  'Tanvi', 'Rithika', 'Shruti', 'Anjali', 'Kriti', 'Nisha', 'Aishwarya', 'Swati', 'Meera', 'Radhika',
  'Nidhi', 'Garima', 'Richa', 'Payal', 'Simran', 'Ishita', 'Arushi', 'Sakshi', 'Anushka', 'Sonali',
  'Shalini', 'Kajal', 'Mansha', 'Preeti', 'Priyanka', 'Rupali', 'Suhani', 'Vanshika', 'Disha', 'Nikita',
  'Rhea', 'Ananya', 'Tanya', 'Jaspreet', 'Gauri'
];

const LAST_NAMES = [
  'Sharma', 'Patel', 'Iyer', 'Nair', 'Kapoor', 'Joshi', 'Mehta', 'Rao', 'Gupta', 'Reddy',
  'Banerjee', 'Verma', 'Singh', 'Choudhury', 'Sen', 'Chatterjee', 'Das', 'Mishra', 'Trivedi', 'Bhatt',
  'Kulkarni', 'Deshmukh', 'Patil', 'Jadhav', 'Saxena', 'Srivastava', 'Dubey', 'Pandey', 'Malhotra', 'Khanna',
  'Arora', 'Grover', 'Bhasin', 'Gill', 'Sodhi', 'Ahluwalia', 'Shetty', 'Hegde', 'Pillai', 'Menon',
  'Subramanian', 'Venkat', 'Naidu', 'Chowdary', 'Jain', 'Shah', 'Aggarwal', 'Goel', 'Bansal', 'Singhal'
];

const COLLEGES = [
  'IIT Bombay', 'IIT Delhi', 'IIT Madras', 'BITS Pilani', 'IIM Ahmedabad', 'IIM Bangalore',
  'Delhi University', 'St. Stephen\'s College', 'RV College of Engineering', 'Manipal Institute of Technology',
  'SRCC Delhi', 'Symbiosis Pune', 'National Law School (NLSIU)', 'Armed Forces Medical College (AFMC)',
  'NIT Trichy', 'SRM University', 'Anna University', 'VIT Vellore', 'Stanford University', 'Columbia University'
];

const DEGREES = [
  'B.Tech in Computer Science', 'B.Tech in Electronics', 'Dual Degree (B.Tech + M.Tech)', 'M.S. in Computer Science',
  'MBA in Finance', 'MBA in Marketing', 'MBBS', 'M.D. in Pediatrics', 'M.D. in Cardiology', 'B.Com (Hons)',
  'Chartered Accountancy (CA)', 'L.L.B.', 'L.L.M.', 'B.Des in Product Design', 'B.Arch', 'M.Tech',
  'M.A. in Economics', 'Ph.D. in Data Science'
];

const COMPANIES = [
  'Google', 'Microsoft', 'McKinsey & Company', 'Goldman Sachs', 'Tata Consultancy Services', 'Infosys',
  'Flipkart', 'Razorpay', 'Apollo Hospitals', 'AZB & Partners', 'Adobe', 'Deloitte', 'Amazon', 'Meta',
  'Uber', 'PwC', 'J.P. Morgan', 'HDFC Bank', 'ICICI Bank', 'Self-Employed (Startup)'
];

const DESIGNATIONS = [
  'Senior Software Engineer', 'Product Manager', 'Investment Banking Associate', 'Management Consultant',
  'UX Lead Designer', 'Pediatrician', 'Cardiologist', 'Corporate Lawyer', 'Tech Lead', 'Engineering Manager',
  'Co-Founder & CEO', 'Senior Financial Analyst', 'Marketing Director', 'HR Business Partner',
  'Research Scientist', 'Architect', 'Data Scientist', 'Vice President - Strategy'
];

const RELIGIONS = ['Hindu', 'Muslim', 'Sikh', 'Christian', 'Jain', 'Buddhist', 'Parsi', 'No Religion'];

const CASTES_BY_RELIGION = {
  Hindu: ['Brahmin', 'Kshatriya', 'Vaishya', 'Kayastha', 'Khatri', 'Nair', 'Iyer', 'Iyengar', 'Lingayat', 'Gowda', 'Maratha', 'Sindhi', 'Arora', 'Open to All'],
  Sikh: ['Jat', 'Khatri', 'Arora', 'Ramgarhia', 'Open to All'],
  Jain: ['Oswal', 'Agarwal', 'Khandelwal', 'Open to All'],
  Muslim: ['Sunni', 'Shia', 'Open to All'],
  Christian: ['Roman Catholic', 'Protestant', 'Syrian Christian', 'Open to All'],
  Buddhist: ['Neo-Buddhist', 'Open to All'],
  Parsi: ['Parsi', 'Open to All'],
  'No Religion': ['Open to All']
};

const LANGUAGES = ['Hindi', 'English', 'Kannada', 'Marathi', 'Tamil', 'Telugu', 'Malayalam', 'Bengali', 'Gujarati', 'Punjabi'];

const HOBBIES = [
  'Hiking & Trekking', 'Photography', 'Classical Music', 'World Traveling', 'Gourmet Cooking',
  'Reading History', 'Playing Squash', 'Yoga & Meditation', 'Creative Writing', 'Volunteering',
  'Playing Keyboard', 'Scuba Diving', 'Gardening', 'Astronomy', 'Running Marathons', 'Wine Tasting',
  'Playing Tennis', 'Oil Painting', 'Salsa Dancing'
];

const INTERESTS = [
  'Tech & Gadgets', 'Finance & Investing', 'Sustainability', 'Self-improvement', 'Cinema & Theatre',
  'Art & Culture', 'Startups & Business', 'Psychology', 'Food & Dining', 'Fitness & Wellness',
  'Philosophy', 'Modern Architecture', 'Astrophysics', 'History & Museums'
];

const PERSONALITY_TYPES = ['INFJ', 'ENFP', 'INTJ', 'ENTJ', 'ENFJ', 'INFP', 'ISTJ', 'ESFJ', 'ESTP', 'ISFJ', 'INTP'];

const RELATIONSHIP_GOALS = [
  'Looking for marriage within 1-2 years',
  'Seeking a life partner who values career and family',
  'Looking for a companion to build a stable future',
  'Marriage-oriented, looking for mutual respect and growth'
];

const SIBLINGS_OPTIONS = [
  '1 elder brother', '1 younger sister', '1 elder sister & 1 younger brother', 'None (Only child)',
  '2 elder sisters', '1 elder brother & 1 elder sister', '1 younger brother'
];

// Helper to generate a random element from an array
const randEl = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Helper to get random sub-array
const randSub = (arr, maxItems = 3) => {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.floor(Math.random() * maxItems) + 1);
};

// Helper to generate random number in range
const randRange = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

export function generateMockProfiles() {
  const customers = [];
  
  // Create 110 customers (55 male, 55 female)
  for (let i = 1; i <= 110; i++) {
    const gender = i <= 55 ? 'Male' : 'Female';
    const firstName = gender === 'Male' ? MALE_FIRST_NAMES[i - 1] : FEMALE_FIRST_NAMES[i - 56];
    const lastName = randEl(LAST_NAMES);
    const city = randEl(CITIES);
    const religion = randEl(RELIGIONS);
    const caste = randEl(CASTES_BY_RELIGION[religion] || ['Open to All']);
    
    // Age and Birth Date (Age between 23 and 38)
    const age = randRange(23, 38);
    const birthYear = 2026 - age;
    const birthMonth = String(randRange(1, 12)).padStart(2, '0');
    const birthDay = String(randRange(1, 28)).padStart(2, '0');
    const dob = `${birthYear}-${birthMonth}-${birthDay}`;
    
    // Height (Males: 168-188 cm, Females: 152-175 cm)
    const height = gender === 'Male' ? randRange(168, 188) : randRange(152, 175);
    
    // Income and career scale with age/experience
    let incomeLPA = randRange(8, 18);
    if (age >= 28 && age < 33) {
      incomeLPA = randRange(18, 45);
    } else if (age >= 33) {
      incomeLPA = randRange(45, 120);
    }
    
    let status = 'Profile Verified';
    const rand = Math.random();
    if (rand < 0.1) status = 'New Lead';
    else if (rand < 0.2) status = 'Onboarding';
    else if (rand < 0.45) status = 'Profile Verified';
    else if (rand < 0.65) status = 'Match Review';
    else if (rand < 0.8) status = 'Match Sent';
    else if (rand < 0.9) status = 'Meeting Scheduled';
    else if (rand < 0.95) status = 'Active';
    else status = 'Paused';

    const portraitIndex = gender === 'Male' ? i : i - 55;
    const photoUrl = `https://randomuser.me/api/portraits/${gender === 'Male' ? 'men' : 'women'}/${portraitIndex}.jpg`;

    const preferredAgeMin = gender === 'Male' ? Math.max(21, age - 6) : Math.max(21, age - 1);
    const preferredAgeMax = gender === 'Male' ? Math.min(45, age + 1) : Math.min(45, age + 6);
    
    const preferredCities = [city, randEl(CITIES)];
    const preferredReligion = [religion, 'No Religion'];
    const preferredLifestyle = [randEl(['Vegetarian', 'Non-Vegetarian', 'Eggetarian', 'Vegan'])];
    
    const possibleProfessions = ['Software Engineer', 'Product Manager', 'Management Consultant', 'Doctor', 'Entrepreneur', 'Lawyer', 'Finance Professional'];
    const preferredProfession = randSub(possibleProfessions, 3);

    const customer = {
      id: `cust-${i}`,
      firstName,
      lastName,
      gender,
      dob,
      age,
      height,
      country: 'India',
      city,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
      phone: `+91 ${randRange(90000, 99999)} ${randRange(10000, 99999)}`,
      
      undergradCollege: randEl(COLLEGES),
      degree: randEl(DEGREES),
      company: randEl(COMPANIES),
      designation: randEl(DESIGNATIONS),
      incomeLPA,
      
      siblings: randEl(SIBLINGS_OPTIONS),
      familyValues: randEl(['Liberal', 'Moderate', 'Conservative', 'Orthodox']),
      
      languagesKnown: randSub(LANGUAGES, 3),
      religion,
      caste,
      openToRelocate: randEl(['Yes', 'No', 'Depends']),
      openToPets: Math.random() > 0.4,
      wantChildren: randEl(['Yes', 'No', 'Undecided']),
      
      smoking: randEl(['Never', 'Occasionally', 'Socially']),
      drinking: randEl(['Never', 'Occasionally', 'Socially', 'Regularly']),
      dietPreference: randEl(['Vegetarian', 'Non-Vegetarian', 'Eggetarian', 'Vegan']),
      
      hobbies: randSub(HOBBIES, 4),
      interests: randSub(INTERESTS, 4),
      personalityType: randEl(PERSONALITY_TYPES),
      workStyle: randEl(['Remote', 'Hybrid', 'On-site']),
      relationshipGoals: randEl(RELATIONSHIP_GOALS),
      photoUrl,
      
      preferredCities,
      preferredAgeMin,
      preferredAgeMax,
      preferredEducation: randEl(['Undergraduate', 'Postgraduate', 'Doctorate', 'Any']),
      preferredProfession,
      preferredReligion,
      preferredLifestyle,
      status
    };
    
    customers.push(customer);
  }
  
  return customers;
}

if (process.argv[1]?.endsWith('seed.js') || process.argv[1]?.endsWith('seed.ts')) {
  console.log('Generating 110 realistic matrimonial profiles...');
  const profiles = generateMockProfiles();
  console.log(`Seeding database...`);
  seedCustomers(profiles);
  console.log('Seeding completed successfully!');
}
