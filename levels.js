(() => {
  "use strict";

  const level = (name, width, gaps, ledges, lampPlatform, extra = {}) => ({
    name,
    width,
    gaps,
    ledges,
    lampPlatform,
    ...extra
  });

  // Ledge: [x, y, width]. Gap: [left, right].
  // Routes are intended paths for validation. They do not restrict the player.
  window.POLISH_EGG_LEVELS = [
    // 01. The original level is unchanged.
    level("ПОСЛЕДНИЙ СВЕТ", 1560,
      [[260, 310], [580, 630], [880, 935]],
      [[160, 194, 100], [310, 166, 100], [450, 194, 105], [605, 164, 105], [765, 194, 100], [915, 164, 95], [1040, 134, 175], [1250, 190, 75]],
      6, { lampOffset: 78, route: [0, 1, 2, 3, 4, 5, 6] }),

    // 02. Zigzag climb to a high lamp. The exit is on the floor below.
    level("ДЕДЛАЙН", 1400, [],
      [[130, 194, 120], [300, 166, 100], [150, 138, 110], [300, 110, 100], [145, 82, 120], [470, 190, 90], [620, 162, 90], [770, 190, 90]],
      4, { route: [0, 1, 2, 3, 4] }),

    // 03. The door stands beside the spawn. Bring the lamp back to it.
    level("НИ ОТЧЁТА НИЧЕГО", 1500,
      [[500, 555], [1000, 1055]],
      [[250, 194, 100], [400, 166, 100], [550, 138, 100], [700, 110, 110], [855, 138, 100], [1005, 166, 100], [1155, 134, 120]],
      6, { doorX: 60, spawn: 100, route: [0, 1, 2, 3, 4, 5, 6], exitRoute: [5, 4, 3, 2, 1, 0] }),

    // 04. The lamp is low. The exit is at the top of the final tower.
    level("СОВЕЩАНИЕ", 1400,
      [[350, 405], [850, 905]],
      [[140, 194, 100], [290, 166, 100], [440, 194, 100], [590, 194, 100], [740, 166, 100], [890, 138, 100], [1040, 110, 100], [1190, 82, 130]],
      3, { route: [0, 1, 2, 3], doorPlatform: 7, exitRoute: [4, 5, 6, 7] }),

    // 05. Move left from the spawn, then return to the central floor door.
    level("ПОНЕДЕЛЬНИК", 1400,
      [[500, 555], [1050, 1105]],
      [[780, 194, 100], [630, 166, 100], [480, 138, 100], [330, 110, 110], [180, 150, 110], [950, 190, 80]],
      4, { doorX: 900, spawn: 940, bossX: 1010, route: [0, 1, 2, 3, 4], exitRoute: [3, 2, 1, 0] }),

    // 06. Start on a high platform and descend to the lamp.
    level("ТАЙМ ЛЕС", 1300,
      [[600, 655], [950, 1005]],
      [[100, 96, 130], [280, 124, 100], [430, 152, 100], [580, 180, 100], [730, 194, 110], [900, 170, 90]],
      4, { spawn: 170, spawnPlatform: 0, bossX: 115, bossPlatform: 0, route: [1, 2, 3, 4] }),

    // 07. Climb the left tower. Return through the centre. Climb to the right exit.
    level("ПЛАНЁРКА", 1450, [],
      [[560, 194, 100], [410, 166, 100], [260, 138, 100], [110, 110, 110], [680, 194, 70], [800, 166, 100], [950, 138, 100], [1100, 110, 100], [1250, 82, 120]],
      3, { spawn: 700, bossX: 800, route: [0, 1, 2, 3], doorPlatform: 8, exitRoute: [2, 1, 0, 4, 5, 6, 7, 8] }),

    // 08. Descend past the central door, climb the right side, then come back.
    level("ПОПИЛ", 1450,
      [[400, 455], [1050, 1105]],
      [[100, 96, 120], [260, 124, 100], [410, 152, 100], [560, 180, 100], [710, 180, 90], [850, 152, 100], [1000, 124, 100], [1150, 96, 130]],
      7, { doorX: 675, spawn: 140, spawnPlatform: 0, bossX: 105, bossPlatform: 0, route: [1, 2, 3, 4, 5, 6, 7], exitRoute: [6, 5, 4, 3, 2, 1] }),

    // 09. Pass the elevated door, cross an up-down arc and return with the lamp.
    level("ТРОЯНСКИЙ КОНЬ", 1550,
      [[550, 605], [1050, 1105]],
      [[120, 194, 100], [270, 166, 100], [420, 138, 110], [580, 110, 100], [730, 82, 110], [890, 110, 100], [1040, 138, 100], [1190, 166, 100], [1340, 194, 110]],
      8, { route: [0, 1, 2, 3, 4, 5, 6, 7, 8], doorPlatform: 2, exitRoute: [7, 6, 5, 4, 3, 2] }),

    // 10. Bring the lamp from the left tower to the distant floor exit.
    level("РАБОТАЙТЕ БРАТЬЯ", 1600,
      [[720, 775], [1200, 1255]],
      [[560, 194, 100], [410, 166, 100], [260, 138, 100], [110, 110, 110], [700, 194, 80], [830, 166, 100], [980, 194, 100], [1130, 166, 100], [1280, 194, 100]],
      3, { spawn: 690, bossX: 800, route: [0, 1, 2, 3], exitRoute: [2, 1, 0, 4, 5, 6, 7, 8] }),

    // 11. Start high on the right. Take the low lamp to the high left door.
    level("ДЛЯ ДЕНЕГ", 1500, [],
      [[1120, 96, 120], [970, 124, 100], [820, 152, 100], [670, 180, 100], [520, 194, 110], [370, 166, 100], [220, 138, 100], [80, 110, 110]],
      4, { spawn: 1180, spawnPlatform: 0, bossX: 1130, bossPlatform: 0, route: [1, 2, 3, 4], doorPlatform: 7, exitRoute: [5, 6, 7] }),

    // 12. A flat sprint with many pits. The return door is at the far left.
    level("НА САЙТЕ РАК", 1700,
      [[260, 320], [500, 560], [740, 800], [980, 1040], [1220, 1280], [1450, 1510]],
      [[230, 194, 90], [470, 194, 90], [710, 194, 90], [950, 194, 90], [1190, 194, 90], [1430, 194, 110]],
      5, { doorX: 50, spawn: 90, route: [5] }),

    // 13. Fetch the low lamp on the left. Climb the central zigzag to the door.
    level("СБОРКА ЖЕНЩИН", 1200,
      [[350, 405], [900, 955]],
      [[600, 194, 100], [450, 166, 100], [300, 194, 100], [150, 194, 110], [730, 194, 100], [650, 166, 100], [760, 138, 100], [650, 110, 100], [760, 82, 130]],
      3, { spawn: 800, bossX: 860, route: [0, 1, 2, 3], doorPlatform: 8, exitRoute: [2, 1, 0, 4, 5, 6, 7, 8] }),

    // 14. Start between two slopes. Take the left lamp to the low right exit.
    level("ДУБАЙСКИЙ САЙТ", 1500,
      [[600, 655], [1100, 1155]],
      [[650, 96, 130], [500, 124, 100], [350, 152, 100], [200, 180, 110], [830, 124, 100], [980, 152, 100], [1130, 180, 100], [1280, 194, 100]],
      3, { spawn: 710, spawnPlatform: 0, bossX: 655, bossPlatform: 0, route: [1, 2, 3], exitRoute: [2, 1, 0, 4, 5, 6, 7] }),

    // 15. Climb the central tower. The floor door waits directly below it.
    level("ЛАНДШАФТ ФИЗКУЛЬТУРА", 1300, [],
      [[500, 194, 150], [630, 166, 150], [500, 138, 150], [630, 110, 150], [500, 82, 150], [330, 194, 90]],
      4, { doorX: 600, spawn: 620, bossX: 680, route: [0, 1, 2, 3, 4], exitRoute: [3, 2, 1, 0] }),

    // 16. Start at the far right. Climb leftwards and drop to the central door.
    level("ПРОЯВИ ИНФИНИТИВУ", 1600,
      [[1050, 1105], [1350, 1405]],
      [[1280, 194, 100], [1130, 166, 100], [980, 138, 100], [830, 110, 100], [680, 82, 110], [300, 194, 100]],
      4, { doorX: 720, spawn: 1450, bossX: 1320, route: [0, 1, 2, 3, 4] }),

    // 17. Run through the low section first. Finish with a climb to the high door.
    level("ПЕРЕД ВЫХОДНЫМИ", 1800,
      [[260, 320], [520, 580], [1120, 1180], [1600, 1660]],
      [[250, 194, 100], [500, 194, 100], [750, 194, 110], [910, 166, 100], [1060, 138, 100], [1210, 110, 100], [1360, 110, 100], [1510, 82, 130]],
      2, { route: [2], doorPlatform: 7, exitRoute: [3, 4, 5, 6, 7] }),

    // 18. Cross right for the lamp, then backtrack to the high door on the left.
    level("КТО ЭТО ВЫСТАВИЛ", 1700,
      [[650, 705], [1200, 1255]],
      [[850, 194, 100], [1000, 166, 100], [1150, 138, 100], [1300, 166, 100], [1450, 194, 110], [700, 194, 100], [550, 166, 100], [400, 138, 100], [250, 110, 100], [100, 82, 130]],
      4, { spawn: 750, bossX: 630, route: [0, 1, 2, 3, 4], doorPlatform: 9, exitRoute: [3, 2, 1, 0, 5, 6, 7, 8, 9] }),

    // 19. Climb to the high right lamp. Return to the floor door at the centre.
    level("НА ОДНОМ УРОВНЕ", 1250,
      [[350, 405], [900, 955]],
      [[250, 194, 100], [400, 166, 100], [550, 138, 100], [700, 110, 100], [850, 82, 110]],
      4, { doorX: 550, spawn: 100, route: [0, 1, 2, 3, 4], exitRoute: [3, 2, 1, 0] }),

    // 20. Final route: left tower, central crossing and a long right tower.
    level("ФИНАЛЬНЫЙ ПОПИЛ", 2100,
      [[450, 505], [900, 955], [1300, 1360], [1700, 1760]],
      [[800, 194, 100], [650, 166, 100], [500, 138, 100], [350, 110, 100], [200, 82, 120], [950, 194, 80], [1080, 166, 100], [1230, 138, 100], [1380, 110, 100], [1530, 82, 100], [1680, 110, 100], [1830, 138, 130]],
      4, { spawn: 1000, bossX: 1080, route: [0, 1, 2, 3, 4], doorPlatform: 11, exitRoute: [3, 2, 1, 0, 5, 6, 7, 8, 9, 10, 11] })
  ];
})();
