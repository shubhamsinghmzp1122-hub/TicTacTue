export function getRankBadge(level) {
  let rName = "", rColor = "", rSvg = "";

  if (level < 10) {
    rName = "NOVICE"; rColor = "#a0a0a0";
    rSvg = `<svg width="80" height="80" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="${rColor}" stroke-width="6"/><circle cx="50" cy="50" r="20" fill="${rColor}"/></svg>`;
  } else if (level < 20) {
    rName = "FIGHTER"; rColor = "#cd7f32";
    rSvg = `<svg width="80" height="80" viewBox="0 0 100 100"><polygon points="50,10 90,40 70,90 30,90 10,40" fill="none" stroke="${rColor}" stroke-width="6"/><polygon points="50,30 70,45 60,75 40,75 30,45" fill="${rColor}"/></svg>`;
  } else if (level < 30) {
    rName = "WARRIOR"; rColor = "#c0c0c0";
    rSvg = `<svg width="80" height="80" viewBox="0 0 100 100"><path d="M50 10 L90 30 L90 70 L50 90 L10 70 L10 30 Z" fill="none" stroke="${rColor}" stroke-width="6"/><circle cx="50" cy="50" r="25" fill="${rColor}"/></svg>`;
  } else if (level < 40) {
    rName = "ELITE"; rColor = "#ffd700";
    rSvg = `<svg width="80" height="80" viewBox="0 0 100 100"><polygon points="50,5 95,50 50,95 5,50" fill="none" stroke="${rColor}" stroke-width="6"/><polygon points="50,25 75,50 50,75 25,50" fill="${rColor}"/></svg>`;
  } else if (level < 50) {
    rName = "MASTER"; rColor = "#00ffff";
    rSvg = `<svg width="80" height="80" viewBox="0 0 100 100"><path d="M50 5 L85 25 L85 75 L50 95 L15 75 L15 25 Z" fill="none" stroke="${rColor}" stroke-width="8"/><polygon points="50,25 70,40 60,65 40,65 30,40" fill="${rColor}"/></svg>`;
  } else if (level < 60) {
    rName = "GRANDMASTER"; rColor = "#ff00ff";
    rSvg = `<svg width="80" height="80" viewBox="0 0 100 100"><polygon points="50,5 65,35 95,40 70,60 80,90 50,75 20,90 30,60 5,40 35,35" fill="none" stroke="${rColor}" stroke-width="6"/><polygon points="50,25 58,40 75,45 60,55 65,70 50,60 35,70 40,55 25,45 42,40" fill="${rColor}"/></svg>`;
  } else if (level < 70) {
    rName = "EPIC"; rColor = "#ff0055";
    rSvg = `<svg width="85" height="85" viewBox="0 0 100 100"><path d="M10 20 L50 5 L90 20 L90 60 L50 95 L10 60 Z" fill="none" stroke="${rColor}" stroke-width="8"/><path d="M30 35 L50 20 L70 35 L70 55 L50 70 L30 55 Z" fill="${rColor}"/></svg>`;
  } else if (level < 80) {
    rName = "MYTHIC"; rColor = "#8a2be2";
    rSvg = `<svg width="90" height="90" viewBox="0 0 100 100"><polygon points="50,5 95,30 75,90 25,90 5,30" fill="none" stroke="${rColor}" stroke-width="6"/><polygon points="50,25 75,45 65,75 35,75 25,45" fill="${rColor}"/><circle cx="50" cy="50" r="10" fill="#fff"/></svg>`;
  } else if (level < 90) {
    rName = "LEGEND"; rColor = "#ff4500";
    rSvg = `<svg width="90" height="90" viewBox="0 0 100 100"><path d="M50 0 L100 40 L75 100 L25 100 L0 40 Z" fill="none" stroke="${rColor}" stroke-width="8"/><polygon points="50,20 80,50 65,85 35,85 20,50" fill="${rColor}"/><polygon points="50,40 60,55 50,70 40,55" fill="#fff"/></svg>`;
  } else if (level < 100) {
    rName = "SUPREME"; rColor = "#ffffff";
    rSvg = `<svg width="95" height="95" viewBox="0 0 100 100"><polygon points="50,0 65,30 100,30 75,55 85,95 50,75 15,95 25,55 0,30 35,30" fill="none" stroke="${rColor}" stroke-width="8"/><polygon points="50,20 58,40 80,40 60,55 68,80 50,65 32,80 40,55 20,40 42,40" fill="${rColor}"/><circle cx="50" cy="53" r="8" fill="#000"/></svg>`;
  } else {
    rName = "IMMORTAL"; rColor = "#ff2a2a";
    rSvg = `<svg width="100" height="100" viewBox="0 0 100 100"><polygon points="50,5 90,25 90,75 50,95 10,75 10,25" fill="none" stroke="#ffd700" stroke-width="8"/><polygon points="50,15 80,30 80,70 50,85 20,70 20,30" fill="none" stroke="${rColor}" stroke-width="6"/><polygon points="50,30 65,45 60,70 40,70 35,45" fill="${rColor}"/><circle cx="50" cy="50" r="10" fill="#ffd700"/></svg>`;
  }

  return { rName, rColor, rSvg };
}

export function formatRankHTML(rank) {
  const r1Svg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="#ffd700" stroke="#000" stroke-width="1" style="filter: drop-shadow(0 0 8px #ffd700); vertical-align: middle; margin-left: 5px;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;
  const r2Svg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="#c0c0c0" stroke="#000" stroke-width="1" style="filter: drop-shadow(0 0 6px #c0c0c0); vertical-align: middle; margin-left: 5px;"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`;
  const r3Svg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="#cd7f32" stroke="#000" stroke-width="1" style="filter: drop-shadow(0 0 6px #cd7f32); vertical-align: middle; margin-left: 5px;"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>`;

  if (rank === 1) return `${rank} ${r1Svg}`;
  if (rank === 2) return `${rank} ${r2Svg}`;
  if (rank === 3) return `${rank} ${r3Svg}`;
  return rank;
}
