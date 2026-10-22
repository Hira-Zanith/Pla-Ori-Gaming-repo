const ground = (x, width) => ({ x, y: 450, width, height: 140, ground: true })
const ledge = (x, y, width = 160) => ({ x, y, width, height: 22, ground: false })

export const LEVELS = [
  {
    name: 'MOSSWAKE FOREST', subtitle: 'Find the three lost embers.', width: 3000,
    color: 0x153d40, accent: 0xe8b76f, checkpointX: 1450, exitX: 2840,
    platforms: [ground(0, 700), ground(825, 685), ground(1640, 620), ground(2390, 610), ledge(320, 372, 185), ledge(1050, 375, 155), ledge(1220, 355, 155), ledge(1930, 354, 190), ledge(2610, 365, 160)],
    sigils: [{ x: 425, y: 330 }, { x: 1300, y: 312 }, { x: 2030, y: 310 }],
    gems: [{ x: 245, y: 415 }, { x: 360, y: 338 }, { x: 480, y: 337 }, { x: 745, y: 325 }, { x: 1110, y: 338 }, { x: 1665, y: 410 }, { x: 2160, y: 408 }, { x: 2330, y: 326 }, { x: 2700, y: 328 }],
    heals: [{ x: 153, y: 410 }, { x: 1770, y: 410 }],
    enemies: [{ x: 570, min: 520, max: 670 }, { x: 1010, min: 900, max: 1130 }, { x: 1870, min: 1770, max: 2100 }, { x: 2660, min: 2470, max: 2770 }],
    spikes: [{ x: 1685, width: 50 }, { x: 2495, width: 48 }],
  },
  {
    name: 'THE SUNKEN KEEP', subtitle: 'The stones remember the light.', width: 3300,
    color: 0x263b4b, accent: 0xa4d5d0, checkpointX: 1550, exitX: 3145,
    platforms: [ground(0, 740), ground(875, 725), ground(1735, 665), ground(2530, 770), ledge(320, 365, 200), ledge(1010, 365, 165), ledge(1170, 330, 170), ledge(2070, 350, 190), ledge(2780, 362, 190)],
    sigils: [{ x: 420, y: 322 }, { x: 1260, y: 285 }, { x: 2170, y: 305 }],
    gems: [{ x: 230, y: 415 }, { x: 360, y: 330 }, { x: 805, y: 325 }, { x: 1085, y: 330 }, { x: 1380, y: 410 }, { x: 1860, y: 410 }, { x: 2460, y: 320 }, { x: 2870, y: 325 }, { x: 3010, y: 410 }],
    heals: [{ x: 1470, y: 410 }, { x: 2730, y: 410 }],
    enemies: [{ x: 610, min: 540, max: 710 }, { x: 1410, min: 1360, max: 1510 }, { x: 1950, min: 1800, max: 2080 }, { x: 2890, min: 2680, max: 3030 }],
    spikes: [{ x: 1790, width: 55 }, { x: 2640, width: 65 }],
  },
  {
    name: 'THE CINDER CROWN', subtitle: 'Wake the last beacon.', width: 3600,
    color: 0x343148, accent: 0xe1a58b, checkpointX: 1480, exitX: 3450,
    platforms: [ground(0, 800), ground(940, 670), ground(1750, 1850), ledge(310, 365, 200), ledge(1160, 350, 220), ledge(2090, 365, 200), ledge(2670, 355, 140)],
    sigils: [{ x: 420, y: 320 }, { x: 1280, y: 305 }, { x: 2190, y: 320 }],
    gems: [{ x: 240, y: 410 }, { x: 365, y: 330 }, { x: 865, y: 320 }, { x: 1200, y: 315 }, { x: 1665, y: 320 }, { x: 1940, y: 410 }, { x: 2230, y: 330 }, { x: 2740, y: 320 }],
    heals: [{ x: 1800, y: 410 }, { x: 2570, y: 410 }, { x: 2850, y: 410 }],
    enemies: [{ x: 610, min: 540, max: 720 }, { x: 1050, min: 990, max: 1140 }, { x: 1980, min: 1850, max: 2080 }],
    spikes: [{ x: 1820, width: 45 }], boss: { x: 3130, min: 2920, max: 3340, health: 12 },
  },
]
