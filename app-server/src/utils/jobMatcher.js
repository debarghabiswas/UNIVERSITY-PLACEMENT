// Job Matching Algorithm
// Matches students with placements based on various criteria

export const calculateMatchScore = (student, placement) => {
  let score = 0;
  let maxScore = 0;
  const details = [];

  // Check CGPA requirement (30 points)
  maxScore += 30;
  if (placement.requirements.minCGPA) {
    if (student.cgpa >= placement.requirements.minCGPA) {
      score += 30;
      details.push({ criteria: 'CGPA', matched: true, weight: 30 });
    } else {
      details.push({
        criteria: 'CGPA',
        matched: false,
        weight: 30,
        reason: `Required: ${placement.requirements.minCGPA}, Your CGPA: ${student.cgpa}`,
      });
    }
  } else {
    score += 30; // If no CGPA requirement, give full points
  }

  // Check department eligibility (20 points)
  maxScore += 20;
  if (
    placement.requirements.eligibleDepartments &&
    placement.requirements.eligibleDepartments.length > 0
  ) {
    if (placement.requirements.eligibleDepartments.includes(student.department)) {
      score += 20;
      details.push({ criteria: 'Department', matched: true, weight: 20 });
    } else {
      details.push({
        criteria: 'Department',
        matched: false,
        weight: 20,
        reason: `Required: ${placement.requirements.eligibleDepartments.join(', ')}`,
      });
    }
  } else {
    score += 20; // If no department requirement, give full points
  }

  // Check graduation year (20 points)
  maxScore += 20;
  if (
    placement.requirements.graduationYear &&
    placement.requirements.graduationYear.length > 0
  ) {
    if (placement.requirements.graduationYear.includes(student.graduationYear)) {
      score += 20;
      details.push({ criteria: 'Graduation Year', matched: true, weight: 20 });
    } else {
      details.push({
        criteria: 'Graduation Year',
        matched: false,
        weight: 20,
        reason: `Required: ${placement.requirements.graduationYear.join(', ')}`,
      });
    }
  } else {
    score += 20; // If no year requirement, give full points
  }

  // Check skills match (30 points)
  maxScore += 30;
  if (
    placement.requirements.requiredSkills &&
    placement.requirements.requiredSkills.length > 0
  ) {
    const studentSkills = student.skills || [];
    const matchedSkills = placement.requirements.requiredSkills.filter((skill) =>
      studentSkills.some(
        (studentSkill) =>
          studentSkill.toLowerCase() === skill.toLowerCase()
      )
    );
    const skillScore =
      (matchedSkills.length / placement.requirements.requiredSkills.length) * 30;
    score += skillScore;
    details.push({
      criteria: 'Skills',
      matched: matchedSkills.length > 0,
      weight: 30,
      matchedSkills: matchedSkills,
      requiredSkills: placement.requirements.requiredSkills,
      score: skillScore,
    });
  } else {
    score += 30; // If no skill requirement, give full points
  }

  const percentageScore = (score / maxScore) * 100;

  return {
    score: Math.round(percentageScore),
    eligible: percentageScore >= 50, // At least 50% match required
    details: details,
    placement: {
      id: placement._id,
      companyName: placement.companyName,
      position: placement.position,
      location: placement.location,
      salary: placement.salary,
    },
  };
};

export const findMatchingPlacements = (student, placements) => {
  const matches = placements
    .map((placement) => calculateMatchScore(student, placement))
    .filter((match) => match.eligible)
    .sort((a, b) => b.score - a.score);

  return matches;
};
