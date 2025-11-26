function daysUntilChristmas() {
  const today = new Date();
  const year = today.getFullYear();
  
  // Christmas is December 25 of the current year
  let christmas = new Date(year, 11, 25); // Month is 0-based (11 = December)

  // If Christmas has already passed this year, use next year
  if (today > christmas) {
    christmas = new Date(year + 1, 11, 25);
  }

  // Calculate difference in days
  const msPerDay = 1000 * 60 * 60 * 24;
  const diff = christmas - today;
  return Math.ceil(diff / msPerDay);
}

// Example:
console.log(`Days until Christmas: ${daysUntilChristmas()}`);