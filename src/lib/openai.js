const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

function getApiConfig() {
  if (typeof process.env.GROQ_API_KEY === 'string' && process.env.GROQ_API_KEY.length > 0) {
    return {
      url: GROQ_API_URL,
      key: process.env.GROQ_API_KEY,
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      isConfigured: true,
      provider: 'Groq',
    };
  }
  if (typeof process.env.OPENAI_API_KEY === 'string' && process.env.OPENAI_API_KEY.length > 0) {
    return {
      url: OPENAI_API_URL,
      key: process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      isConfigured: true,
      provider: 'OpenAI',
    };
  }
  return {
    isConfigured: false,
  };
}

// 1. Generate AI Compatibility Explanation
export async function generateCompatibilityExplanation(p1, p2, result) {
  const score = result.score;
  const breakdown = result.breakdown;
  const config = getApiConfig();

  if (config.isConfigured) {
    try {
      const prompt = `
        You are an elite, emotionally intelligent matchmaker. Write a professional, human-like matchmaking compatibility summary (2-3 sentences, maximum 60 words) for an internal dashboard explaining the match between:
        - Customer A: ${p1.firstName} (${p1.gender}, Age ${p1.age}, ${p1.designation} at ${p1.company}, based in ${p1.city}, ${p1.religion}, caste ${p1.caste}, family values: ${p1.familyValues}, diet: ${p1.dietPreference}, wants children: ${p1.wantChildren}, hobbies: ${p1.hobbies.join(', ')})
        - Customer B: ${p2.firstName} (${p2.gender}, Age ${p2.age}, ${p2.designation} at ${p2.company}, based in ${p2.city}, ${p2.religion}, caste ${p2.caste}, family values: ${p2.familyValues}, diet: ${p2.dietPreference}, wants children: ${p2.wantChildren}, hobbies: ${p2.hobbies.join(', ')})
        
        The calculated compatibility score is ${score}% with the following category sub-scores (0-100):
        - Age: ${breakdown.age}
        - Lifestyle: ${breakdown.lifestyle}
        - Cultural & Values: ${breakdown.values}
        - Career & Education: ${breakdown.career}
        - Location: ${breakdown.location}
        - Family Goals: ${breakdown.familyGoals}
        
        Tone should be warm, premium, relationship-focused, and objective. Avoid generic lists. Focus on why they match well.
      `;

      const response = await fetch(config.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.key}`,
        },
        body: JSON.stringify({
          model: config.model,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
          max_tokens: 150,
        }),
      });

      if (response.ok) {
        const json = await response.json();
        const content = json.choices?.[0]?.message?.content?.trim();
        if (content) return content;
      }
    } catch (error) {
      console.error(`Error generating AI explanation via ${config.provider}:`, error);
    }
  }

  return generateLocalCompatibilityExplanation(p1, p2, score, breakdown);
}

// 2. Generate Personalized Match Introduction
export async function generateMatchIntroduction(sender, receiver) {
  const config = getApiConfig();

  if (config.isConfigured) {
    try {
      const prompt = `
        You are a premium matchmaker. Write a warm, trust-oriented, and highly personalized email introduction presenting ${sender.firstName} to ${receiver.firstName}.
        
        Sender Profile Details:
        - Name: ${sender.firstName} ${sender.lastName}
        - Gender: ${sender.gender}
        - Age: ${sender.age}
        - Height: ${Math.round(sender.height / 30.48 * 10) / 10} feet (${sender.height} cm)
        - City: ${sender.city}
        - Religion: ${sender.religion} (Caste: ${sender.caste})
        - College: ${sender.undergradCollege}
        - Profession: ${sender.designation} at ${sender.company}
        - Lifestyle: Diet: ${sender.dietPreference}, Hobbies: ${sender.hobbies.slice(0, 3).join(', ')}
        - Relationship Goals: ${sender.relationshipGoals}
        
        Write a short message (80-120 words) that:
        1. Greets ${receiver.firstName} warmly.
        2. Introduces ${sender.firstName} showing respect and highlight shared interests.
        3. Invites ${receiver.firstName} to review the full profile and let the matchmaker know if they are open to an introduction call.
        4. Keeps the tone premium, matrimonial-focused, and emotionally intelligent.
      `;

      const response = await fetch(config.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.key}`,
        },
        body: JSON.stringify({
          model: config.model,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
          max_tokens: 250,
        }),
      });

      if (response.ok) {
        const json = await response.json();
        const content = json.choices?.[0]?.message?.content?.trim();
        if (content) return content;
      }
    } catch (error) {
      console.error(`Error generating AI introduction via ${config.provider}:`, error);
    }
  }

  return generateLocalMatchIntroduction(sender, receiver);
}

// 3. Parse Natural Language Query to Filters
export async function parseNaturalLanguageSearch(query) {
  const config = getApiConfig();

  if (config.isConfigured) {
    try {
      const prompt = `
        You are the backend parser for an internal matchmaking system. Your job is to translate a natural language search query from a matchmaker into a structured JSON filter object.
        
        The user query is: "${query}"
        
        Extract the following fields if mentioned:
        - ageMin: number
        - ageMax: number
        - religion: "Hindu" | "Muslim" | "Sikh" | "Christian" | "Jain" | "Buddhist" | "Parsi" | "No Religion"
        - caste: string
        - city: string (one of: "Bangalore", "Mumbai", "Delhi NCR", "Pune", "Hyderabad", "Chennai", "Kolkata", "Gurgaon", "Noida", "Ahmedabad")
        - incomeMin: number
        - incomeMax: number
        - education: string
        - relocate: "Yes" | "No" | "Depends"
        - children: "Yes" | "No" | "Undecided"
        
        Return ONLY valid JSON. No markdown backticks, no comments, no additional text. If a field is not found, do not include it.
      `;

      const response = await fetch(config.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.key}`,
        },
        body: JSON.stringify({
          model: config.model,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.1,
          max_tokens: 150,
        }),
      });

      if (response.ok) {
        const json = await response.json();
        const content = json.choices?.[0]?.message?.content?.trim();
        if (content) {
          const cleaned = content.replace(/```json/g, '').replace(/```/g, '').trim();
          return JSON.parse(cleaned);
        }
      }
    } catch (error) {
      console.error(`Error parsing natural language search via ${config.provider}:`, error);
    }
  }

  return parseLocalNaturalLanguageQuery(query);
}


function generateLocalCompatibilityExplanation(p1, p2, score, breakdown) {
  const commonHobbies = p1.hobbies.filter((h) => p2.hobbies.includes(h));
  const hobbyPhrase = commonHobbies.length > 0 
    ? `Both share a mutual interest in ${commonHobbies[0]}.` 
    : `They share active lifestyle preferences (with hobbies like ${p1.hobbies[0]} and ${p2.hobbies[0]}).`;

  if (score >= 85) {
    return `Excellent Compatibility (${score}%). Both individuals are based in ${p1.city === p2.city ? p1.city : 'top tier cities'}, share highly aligned family values (${p1.familyValues}), and have similar diet preferences (${p1.dietPreference}). Their careers in ${p1.designation.includes('Engineer') || p1.designation.includes('Tech') ? 'technology' : 'professional business'} are well-matched, and they have fully aligned family goals regarding children.`;
  } else if (score >= 70) {
    return `Strong Match (${score}%). They reside in ${p1.city === p2.city ? p1.city : 'compatible cities'} and have solid values alignment (${p1.familyValues} background). ${hobbyPhrase} Their professional backgrounds (earning ${p1.incomeLPA} LPA and ${p2.incomeLPA} LPA) and shared views on pet ownership and relocating establish a strong foundation.`;
  } else {
    return `Moderate Match (${score}%). They share common values, though there are moderate differences in lifestyle (such as smoking/drinking choices) or location. Education levels are comparable (both attended top tier colleges like ${p1.undergradCollege} and ${p2.undergradCollege}), making it worth a review.`;
  }
}

function generateLocalMatchIntroduction(sender, receiver) {
  const feetVal = Math.round(sender.height / 30.48 * 10) / 10;
  const commonInterest = sender.hobbies[0] || 'exploring new places';
  
  return `Hi ${receiver.firstName},\n\nI hope you are doing well. I would like to introduce you to ${sender.firstName} ${sender.lastName}, a candidate we recently reviewed for you.\n\n${sender.firstName} is a ${sender.age}-year-old ${sender.designation} currently working at ${sender.company} in ${sender.city}, earning ${sender.incomeLPA} LPA. Standing ${feetVal} ft, ${sender.firstName.toLowerCase()} comes from a ${sender.familyValues.toLowerCase()} ${sender.religion} family and values family connections, holds a degree from ${sender.undergradCollege}, and enjoys ${commonInterest} in their free time.\n\nBased on your profile and preferred preferences, we believe ${sender.firstName}'s career path, lifestyle, and values represent a very strong match for you. Please let me know if you would like me to share more details or coordinate an introduction call.\n\nWarm regards,\nYour Relationship Manager`;
}

function parseLocalNaturalLanguageQuery(query) {
  const lowercase = query.toLowerCase();
  const filters = {};

  const cities = ['bangalore', 'mumbai', 'delhi', 'pune', 'hyderabad', 'chennai', 'kolkata', 'gurgaon', 'noida', 'ahmedabad'];
  for (const city of cities) {
    if (lowercase.includes(city)) {
      if (city === 'delhi') filters.city = 'Delhi NCR';
      else filters.city = city.charAt(0).toUpperCase() + city.slice(1);
      break;
    }
  }

  const religions = ['hindu', 'muslim', 'sikh', 'christian', 'jain', 'buddhist', 'parsi'];
  for (const religion of religions) {
    if (lowercase.includes(religion)) {
      filters.religion = religion.charAt(0).toUpperCase() + religion.slice(1);
      break;
    }
  }

  if (lowercase.includes('high income') || lowercase.includes('earning well') || lowercase.includes('rich')) {
    filters.incomeMin = 30;
  } else if (lowercase.includes('crore') || lowercase.includes('cr')) {
    filters.incomeMin = 80;
  } else if (lowercase.includes('lakhs') || lowercase.includes('lpa')) {
    const match = lowercase.match(/(\d+)\s*(?:lpa|lakhs|lakh)/);
    if (match && match[1]) {
      filters.incomeMin = parseInt(match[1]);
    }
  }

  if (lowercase.includes('young') || lowercase.includes('under 30') || lowercase.includes('below 30')) {
    filters.ageMax = 29;
  } else if (lowercase.includes('above 30') || lowercase.includes('over 30')) {
    filters.ageMin = 30;
  } else {
    const rangeMatch = lowercase.match(/(\d+)\s*(?:to|and|-)\s*(\d+)/);
    if (rangeMatch && rangeMatch[1] && rangeMatch[2]) {
      filters.ageMin = parseInt(rangeMatch[1]);
      filters.ageMax = parseInt(rangeMatch[2]);
    } else {
      const singleAge = lowercase.match(/(?:age|around)\s*(\d+)/);
      if (singleAge && singleAge[1]) {
        const val = parseInt(singleAge[1]);
        filters.ageMin = val - 2;
        filters.ageMax = val + 2;
      }
    }
  }

  if (lowercase.includes('relocate') || lowercase.includes('relocation')) {
    if (lowercase.includes('open') || lowercase.includes('willing')) {
      filters.relocate = 'Yes';
    } else if (lowercase.includes('not open') || lowercase.includes('refuse')) {
      filters.relocate = 'No';
    }
  }

  if (lowercase.includes('children') || lowercase.includes('kids')) {
    if (lowercase.includes('want') || lowercase.includes('interested')) {
      filters.children = 'Yes';
    } else if (lowercase.includes('no') || lowercase.includes('don\'t want')) {
      filters.children = 'No';
    }
  }

  return filters;
}
