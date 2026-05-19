// Mock Resume Parser
// In production, this would use actual PDF parsing libraries like pdf-parse
// or external APIs for resume parsing

export const parseResume = (filename) => {
  // Mock parsed data - in production, this would extract actual content from the file
  const mockParsedData = {
    education: [
      'Bachelor of Technology in Computer Science',
      'Higher Secondary Certificate',
    ],
    experience: [
      'Software Developer Intern at TechCorp (6 months)',
      'Web Development Freelancer (1 year)',
    ],
    skills: [
      'JavaScript',
      'Python',
      'React',
      'Node.js',
      'MongoDB',
      'Express.js',
      'Git',
      'Docker',
    ],
    projects: [
      'E-commerce Website - Built a full-stack e-commerce platform',
      'Task Management App - Developed a collaborative task management tool',
      'Portfolio Website - Personal portfolio showcasing projects',
    ],
  };

  return mockParsedData;
};

export const extractSkillsFromText = (text) => {
  // Mock skill extraction - in production, use NLP or keyword matching
  // This implementation uses simple keyword matching for demonstration
  const commonSkills = [
    'JavaScript',
    'Python',
    'Java',
    'C++',
    'React',
    'Angular',
    'Vue',
    'Node.js',
    'Express',
    'Django',
    'Flask',
    'Spring Boot',
    'MongoDB',
    'MySQL',
    'PostgreSQL',
    'Redis',
    'Docker',
    'Kubernetes',
    'AWS',
    'Azure',
    'GCP',
    'Git',
    'CI/CD',
    'REST API',
    'GraphQL',
    'Machine Learning',
    'Data Science',
    'AI',
  ];

  if (!text || typeof text !== 'string') {
    return [];
  }

  const textLower = text.toLowerCase();
  const foundSkills = commonSkills.filter((skill) =>
    textLower.includes(skill.toLowerCase())
  );
  
  return foundSkills;
};
