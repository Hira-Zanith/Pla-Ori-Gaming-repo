import Phaser from 'phaser'
import { normalizeLanguage } from './language.js'
import { DEFAULT_APPEARANCE, getAppearancePalette } from './profile.js'
import { WORLD, SPAWN, INTERACTIONS, PALMS, safePosition, movePosition, findNearby, zoneAt } from './map.js'

export const VILLAGE_STATE = 'village:state'
export const VILLAGE_COMMAND = 'village:command'
export const VILLAGE_INTERACT = 'village:interact'
export const VILLAGE_PAUSE = 'village:pause'

const C = { grass: 0x94ab70, grassLight: 0xafbc7e, leaf: 0x456d4e, leafLight: 0x6e9557, sand: 0xddc798, sandLight: 0xe8d6aa, wood: 0x835a3e, woodLight: 0xb17c50, roof: 0xb96c49, roofLight: 0xd68c58, cream: 0xffefcb, gold: 0xe4b65c, ink: 0x284e45 }
const poly = (g, points) => g.fillPoints(points.map(([x, y]) => ({ x, y })), true)
const freshPress = (key) => Phaser.Input.Keyboard.JustDown(key) && !key.originalEvent?.repeat
const LABELS = { elder: 'ELDER', seller: 'TEXTILES', organizer: 'COMMUNITY', child: 'FOLK GAME', krama: 'KRAMA', sampot: 'SAMPOT', flowers: 'FLOWERS', basket: 'BASKET', cloth: 'CLOTH', home: 'HOME', rice: 'RICE FIELD', pond: 'POND', pagoda: 'COURTYARD', farmer: 'RICE GROWER', 'paddy-display': 'PADDY', 'rice-display': 'MILLED RICE', weaver: 'WEAVER', 'loom-display': 'LOOM MODEL', cook: 'BANANA ANSOM', potter: 'POTTER', 'pot-display': 'COOKING POT', 'jar-display': 'WATER JAR', 'craft-showcase': 'VILLAGE MAKERS', musician: 'MUSIC CORNER', 'dance-guide': 'PERFORMING ARTS', storyteller: 'STORY CORNER', 'boat-guide': 'BOAT TEAM', 'heritage-showcase': 'OUR LEARNING JOURNEY' }
const CLOTH_COLORS = { gold: 0xd1a34c, indigo: 0x5c7196, coral: 0xbe725c }

export default class VillageScene extends Phaser.Scene {
  constructor() { super('KhmerVillageScene') }

  create() {
    this.language = 'en'
    this.position = { ...SPAWN }
    this.velocity = { x: 0, y: 0 }
    this.virtualInput = { x: 0, y: 0 }
    this.blocked = true
    this.progress = { completed: [], items: [], delivered: false, collection: {}, targetId: 'elder' }
    this.exhibitionSignature = ''
    this.heritageSignature = ''
    this.nextPublish = 0
    this.lastSignature = ''
    this.walkTime = 0
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
    this.itemImages = new Map()
    this.npcs = new Map()
    this.markers = new Map()
    this.createTextures()
    this.updateAppearance(DEFAULT_APPEARANCE)
    this.createVillage()
    this.playerShadow = this.add.ellipse(SPAWN.x, SPAWN.y + 2, 36, 13, 0x355242, 0.25).setDepth(SPAWN.y - 1)
    this.player = this.add.image(SPAWN.x, SPAWN.y + 6, `${this.playerTexturePrefix}-0`).setOrigin(0.5, 1).setDepth(SPAWN.y)
    this.nearRing = this.add.ellipse(0, 0, 74, 27).setStrokeStyle(2, C.cream, 0.9).setDepth(2).setVisible(false)
    this.targetArrow = this.add.image(0, 0, 'village-arrow').setScrollFactor(0).setDepth(5000).setVisible(false)
    this.targetDistance = this.add.text(0, 0, '', { fontFamily: 'Arial, sans-serif', fontSize: '11px', fontStyle: 'bold', color: '#fff1cf', backgroundColor: '#294e45', padding: { x: 6, y: 4 } }).setOrigin(0.5).setScrollFactor(0).setDepth(5001)
    this.keys = this.input.keyboard.addKeys('W,A,S,D,E,SPACE,ESC,P')
    this.cursors = this.input.keyboard.createCursorKeys()
    this.commandHandler = (command) => this.onCommand(command)
    this.resizeHandler = () => this.resizeWorld()
    this.game.events.on(VILLAGE_COMMAND, this.commandHandler)
    this.scale.on(Phaser.Scale.Events.RESIZE, this.resizeHandler)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this)
    this.cameras.main.setBounds(0, 0, WORLD.width, WORLD.height).startFollow(this.player, true, 1, 1)
    this.resizeWorld()
    this.publish(true)
  }

  texture(key, width, height, draw) {
    if (this.textures.exists(key)) return
    const g = this.make.graphics({ x: 0, y: 0, add: false })
    draw(g)
    g.generateTexture(key, width, height)
    g.destroy()
  }

  updateAppearance(appearance) {
    const palette = getAppearancePalette(appearance)
    const signature = JSON.stringify(palette)
    if (signature === this.appearanceSignature) return
    const previousPrefix = this.playerTexturePrefix
    const prefix = previousPrefix === 'village-avatar-a' ? 'village-avatar-b' : 'village-avatar-a'
    const color = key => Number.parseInt(palette[key].slice(1), 16)
    for (let frame = 0; frame < 3; frame++) this.texture(`${prefix}-${frame}`, 64, 88, g => {
      const stride = frame === 1 ? 3 : frame === 2 ? -3 : 0
      g.fillStyle(color('trousers')).fillRoundedRect(19, 55 + stride, 11, 22, 4).fillRoundedRect(35, 55 - stride, 11, 22, 4)
      g.fillStyle(0x5d4a3a).fillRoundedRect(17, 73 + stride, 14, 7, 3).fillRoundedRect(34, 73 - stride, 14, 7, 3)
      g.fillStyle(color('shirt')).fillRoundedRect(15, 33, 34, 31, 9)
      g.fillStyle(color('skin')).fillRoundedRect(9, 39 - stride, 10, 23, 5).fillRoundedRect(45, 39 + stride, 10, 23, 5)
      g.fillCircle(32, 24, 17).fillRect(26, 32, 12, 9)
      g.fillStyle(color('hair')).fillEllipse(32, 13, 34, 19).fillEllipse(18, 24, 7, 16).fillEllipse(46, 24, 7, 16)
      if (palette.style === 'tied-hair') g.fillCircle(43, 7, 7)
      g.fillStyle(0x3b392f).fillCircle(25, 26, 1.6).fillCircle(39, 26, 1.6)
      g.lineStyle(1.5, 0x835c43).lineBetween(29, 32, 35, 32)
      g.fillStyle(color('scarf')).fillRect(17, 37, 30, 7).fillRect(36, 38, 8, 24)
      g.lineStyle(1, 0xf3dab2, .75).lineBetween(18, 40, 47, 40).lineBetween(40, 39, 40, 61)
    })
    // Swap the live image before disposing the old three frames. No texture accumulation.
    this.playerTexturePrefix = prefix
    this.player?.setTexture(`${prefix}-0`)
    if (previousPrefix) for (let frame = 0; frame < 3; frame++) this.textures.remove(`${previousPrefix}-${frame}`)
    this.appearanceSignature = signature
  }

  createTextures() {
    this.texture('village-grass', 256, 256, (g) => {
      g.fillStyle(C.grass).fillRect(0, 0, 256, 256)
      for (let i = 0; i < 90; i++) {
        const x = (i * 73 + 12) % 256; const y = (i * 97 + 36) % 256
        g.fillStyle(i % 3 ? C.grassLight : 0x7e9a64, 0.4).fillEllipse(x, y, 6 + i % 8, 3)
        if (i % 6 === 0) g.lineStyle(1, 0x6c8b59, 0.5).lineBetween(x, y, x - 2, y - 5).lineBetween(x + 3, y, x + 5, y - 6)
      }
    })
    this.texture('village-palm', 220, 260, (g) => {
      g.fillStyle(0x375641, 0.18).fillEllipse(132, 233, 153, 35)
      g.fillStyle(0x8e754f); poly(g, [[103, 248], [124, 248], [119, 125], [105, 120]])
      g.lineStyle(3, 0xb29b6a)
      for (let y = 140; y < 243; y += 15) g.lineBetween(106, y, 119, y + 4)
      const branches = [
        [[112, 119], [60, 85], [7, 114], [36, 79], [80, 73]],
        [[112, 119], [74, 47], [30, 27], [82, 30], [111, 73]],
        [[112, 119], [118, 48], [164, 14], [142, 58], [134, 104]],
        [[112, 119], [164, 76], [213, 101], [173, 103], [145, 130]],
        [[112, 119], [157, 133], [188, 185], [150, 156], [122, 136]],
        [[112, 119], [66, 136], [27, 181], [51, 126], [90, 110]],
      ]
      branches.forEach((points, index) => { g.fillStyle(index % 2 ? C.leafLight : C.leaf); poly(g, points) })
      g.lineStyle(2, 0xa2ad64, 0.65).lineBetween(111, 118, 63, 94).lineBetween(112, 113, 83, 54).lineBetween(119, 113, 139, 55).lineBetween(122, 120, 179, 95)
      g.fillStyle(0x817449).fillCircle(108, 124, 7).fillCircle(120, 123, 7).fillCircle(114, 133, 6)
    })
    this.texture('village-home', 370, 310, (g) => {
      g.fillStyle(0x456442, 0.2).fillEllipse(202, 278, 323, 46)
      g.fillStyle(0x694a35).fillRect(64, 155, 14, 134).fillRect(291, 155, 14, 134).fillRect(135, 170, 12, 114).fillRect(234, 170, 12, 114)
      g.fillStyle(0x94633e).fillRect(58, 120, 255, 111)
      g.fillStyle(0xbe8b56).fillRect(61, 127, 249, 85)
      g.lineStyle(2, 0x9e7049)
      for (let y = 138; y < 212; y += 12) g.lineBetween(62, y, 309, y)
      g.fillStyle(0x4d5845).fillRect(83, 148, 47, 43).fillRect(237, 148, 46, 43)
      g.fillStyle(0xe3c18b).fillRect(87, 152, 39, 5).fillRect(241, 152, 38, 5)
      g.fillStyle(0x6c4934).fillRect(164, 150, 44, 70)
      g.fillStyle(0xcba36b).fillRect(161, 149, 4, 72).fillRect(206, 149, 4, 72)
      g.fillStyle(C.roof); poly(g, [[31, 127], [80, 60], [284, 60], [340, 127]])
      g.fillStyle(C.roofLight); poly(g, [[30, 120], [81, 50], [282, 50], [334, 120]])
      g.lineStyle(3, 0xb16b45)
      for (let x = 70; x < 302; x += 18) g.lineBetween(x, 111, 97 + (x - 70) * 0.8, 59)
      g.fillStyle(0xe6b777).fillRect(25, 119, 317, 8).fillRect(77, 47, 211, 7)
      g.fillStyle(0xd2a470).fillRect(45, 215, 283, 12)
      g.fillStyle(0x986c46).fillRect(46, 226, 281, 9)
      g.fillStyle(0xe6bd84).fillRect(47, 194, 107, 5).fillRect(215, 194, 112, 5)
      for (let x = 52; x < 151; x += 23) g.fillRect(x, 193, 5, 26)
      for (let x = 218; x < 322; x += 23) g.fillRect(x, 193, 5, 26)
      for (let i = 0; i < 5; i++) {
        g.fillStyle(i % 2 ? 0xb88e5b : 0xd3ab73).fillRect(161 - i * 2, 235 + i * 12, 49 + i * 4, 10)
      }
      g.fillStyle(0xa15e43).fillEllipse(57, 210, 22, 19)
      g.fillStyle(C.leaf).fillEllipse(52, 191, 12, 30).fillEllipse(64, 193, 10, 24)
    })
    this.texture('village-market', 450, 240, (g) => {
      g.fillStyle(0x345240, 0.2).fillEllipse(230, 219, 403, 35)
      g.fillStyle(C.wood).fillRect(43, 72, 12, 150).fillRect(393, 72, 12, 150)
      g.fillStyle(0x7e6950).fillRect(44, 141, 361, 69)
      g.fillStyle(0xad8555).fillRect(45, 152, 359, 46)
      g.lineStyle(2, 0x896441)
      for (let x = 55; x < 400; x += 22) g.lineBetween(x, 153, x, 197)
      for (let i = 0; i < 9; i++) {
        g.fillStyle(i % 2 ? 0xd8a366 : 0xf0dcaa)
        poly(g, [[22 + i * 45, 103], [52 + i * 39, 40], [91 + i * 39, 40], [67 + i * 45, 103]])
        g.fillRoundedRect(22 + i * 45, 101, 45, 21, { tl: 0, tr: 0, bl: 9, br: 9 })
      }
      g.fillStyle(0x806444).fillRect(43, 35, 363, 8)
      g.fillStyle(0x734b40).fillRect(95, 128, 48, 25)
      g.fillStyle(0xa15b52).fillRect(156, 130, 47, 23)
      g.fillStyle(0xd1b177).fillRect(222, 129, 47, 24)
      g.fillStyle(0x668679).fillRect(282, 128, 47, 25)
      g.lineStyle(2, 0xf0dbb1, 0.7)
      for (let x = 100; x < 329; x += 17) g.lineBetween(x, 130, x, 151)
    })
    this.texture('village-pagoda', 410, 380, (g) => {
      g.fillStyle(0x456442, 0.2).fillEllipse(220, 355, 374, 44)
      g.fillStyle(0xc7aa7b).fillRect(50, 316, 313, 28)
      g.fillStyle(0xf1d7a0).fillRect(62, 229, 290, 89)
      g.fillStyle(0xdbc18a).fillRect(68, 306, 278, 11)
      for (const x of [77, 137, 259, 319]) { g.fillStyle(0xfbedc6).fillRect(x, 222, 13, 91); g.fillStyle(C.gold).fillRect(x - 3, 226, 19, 8) }
      g.fillStyle(0x8b5c43).fillRect(177, 247, 58, 68)
      g.fillStyle(0xe5b762).fillRect(170, 240, 7, 77).fillRect(235, 240, 7, 77)
      g.fillStyle(0xa55e43); poly(g, [[35, 234], [105, 164], [307, 164], [378, 234]])
      g.fillStyle(0xcc8251); poly(g, [[59, 206], [118, 132], [294, 132], [355, 206]])
      g.fillStyle(0x9d5740); poly(g, [[91, 172], [206, 64], [319, 172]])
      g.fillStyle(0xd8a34f); poly(g, [[117, 162], [206, 82], [294, 162]])
      g.fillStyle(0x8d6247); poly(g, [[142, 158], [206, 102], [268, 158]])
      g.lineStyle(6, 0xe8bf6d).lineBetween(30, 232, 381, 232).lineBetween(54, 205, 358, 205).lineBetween(86, 171, 322, 171)
      g.lineStyle(5, 0xf0cf83).lineBetween(89, 171, 206, 60).lineBetween(206, 60, 322, 171)
      g.fillStyle(C.gold); poly(g, [[201, 65], [206, 21], [213, 65]])
      for (const [x, y, flip] of [[35, 234, -1], [378, 234, 1], [59, 206, -1], [355, 206, 1]]) {
        poly(g, [[x, y], [x + flip * 13, y - 34], [x + flip * 2, y - 22], [x - flip * 8, y]])
      }
      for (let i = 0; i < 3; i++) { g.fillStyle(i % 2 ? 0xe7ce9a : 0xc9b17f).fillRect(152 - i * 6, 342 + i * 10, 108 + i * 12, 10) }
    })
    const characters = [
      ['elder', 0xe8d5b4, 0x806b61, 0xc9c4af, 0xb78157],
      ['seller', 0xa85d69, 0x594e68, 0x33352f, 0xc9936a],
      ['organizer', 0x3c8071, 0x6e6552, 0x35392d, 0xb77b53],
      ['child', 0xe9b45d, 0x62727e, 0x35362d, 0xc88b60],
      ['farmer', 0x8b9255, 0x666a50, 0x3f3c2f, 0xba8055],
      ['weaver', 0x5d7995, 0x4f5c73, 0x33352f, 0xc28b64],
      ['cook', 0xb87050, 0x75806b, 0x39342d, 0xbd845b],
      ['potter', 0xc1996a, 0x5d6e6b, 0x453b30, 0xb98057],
      ['musician', 0x716e9c, 0x5b6175, 0x333a32, 0xbc845f],
      ['dance-guide', 0xd39a62, 0x786080, 0x35382f, 0xc68e67],
      ['storyteller', 0x6e8991, 0x545e6b, 0xc1bba6, 0xb77f59],
      ['boat-guide', 0x4c918d, 0x7e785e, 0x343b33, 0xc28a61],
    ]
    for (const [id, shirt, trousers, hair, skin] of characters) for (let frame = 0; frame < 3; frame++) {
      this.texture(`village-${id}-${frame}`, 64, 88, (g) => {
        const stride = frame === 1 ? 3 : frame === 2 ? -3 : 0
        g.fillStyle(trousers).fillRoundedRect(19, 55 + stride, 11, 22, 4).fillRoundedRect(35, 55 - stride, 11, 22, 4)
        g.fillStyle(0x5d4a3a).fillRoundedRect(17, 73 + stride, 14, 7, 3).fillRoundedRect(34, 73 - stride, 14, 7, 3)
        g.fillStyle(shirt).fillRoundedRect(15, 33, 34, 31, 9)
        g.fillStyle(skin).fillRoundedRect(9, 39 - stride, 10, 23, 5).fillRoundedRect(45, 39 + stride, 10, 23, 5)
        g.fillStyle(skin).fillCircle(32, 24, 17).fillRect(26, 32, 12, 9)
        g.fillStyle(hair).fillEllipse(32, 13, 34, 19).fillEllipse(18, 24, 7, 16).fillEllipse(46, 24, 7, 16)
        if (['seller', 'weaver', 'cook', 'dance-guide'].includes(id)) g.fillCircle(43, 7, 7)
        g.fillStyle(0x3b392f).fillCircle(25, 26, 1.6).fillCircle(39, 26, 1.6)
        g.lineStyle(1.5, 0x835c43).lineBetween(29, 32, 35, 32)
        if (id === 'player' || id === 'elder') {
          g.fillStyle(id === 'player' ? 0xba6251 : 0x748b83).fillRect(17, 37, 30, 7).fillRect(36, 38, 8, 24)
          g.lineStyle(1, 0xf3dab2, 0.75).lineBetween(18, 40, 47, 40).lineBetween(40, 39, 40, 61)
        }
        if (id === 'seller') { g.fillStyle(C.gold).fillRect(17, 58, 31, 3); g.fillStyle(0xbd8395).fillRect(20, 65, 25, 8) }
        if (id === 'elder') g.lineStyle(3, 0x8b6a43).lineBetween(53, 58, 53, 83)
        if (id === 'farmer') {
          g.fillStyle(0xd9bd7f); poly(g, [[6, 14], [32, 0], [58, 14]])
          g.fillStyle(0xa78853).fillEllipse(32, 15, 57, 6)
          g.lineStyle(1, 0xf0d9a0).lineBetween(31, 3, 15, 13).lineBetween(33, 3, 49, 13)
        }
        if (id === 'weaver') {
          g.fillStyle(0xe5c99b).fillRect(18, 38, 28, 6).fillRect(20, 38, 7, 21)
          g.lineStyle(1, 0x6e8b9c).lineBetween(18, 41, 46, 41).lineBetween(23, 39, 23, 58)
        }
        if (id === 'cook') {
          g.fillStyle(0xe7dcc0).fillRect(21, 43, 22, 20).fillRect(27, 35, 10, 9)
          g.lineStyle(2, 0x9a9d79).lineBetween(23, 54, 41, 54)
        }
        if (id === 'potter') {
          g.fillStyle(0x91644c).fillRect(20, 44, 24, 20).fillRect(27, 35, 10, 11)
          g.fillStyle(0xd6b490).fillCircle(28, 51, 3).fillCircle(38, 59, 2)
        }
        // Ordinary workshop clothes distinguish the guides; these are not ritual costumes.
        if (id === 'musician') {
          g.fillStyle(0xe8d5aa).fillRect(20, 38, 5, 22)
          g.lineStyle(1, 0x91849e).lineBetween(20, 43, 25, 43).lineBetween(20, 49, 25, 49)
        }
        if (id === 'dance-guide') g.fillStyle(0xf1d8a0).fillRect(18, 58, 28, 4)
        if (id === 'storyteller') {
          g.lineStyle(1.5, 0x625b45).strokeCircle(25, 26, 5).strokeCircle(39, 26, 5).lineBetween(30, 26, 34, 26)
          g.fillStyle(0xe1c79a).fillRect(22, 49, 19, 12)
        }
        if (id === 'boat-guide') {
          g.fillStyle(0xddac67).fillRect(18, 36, 8, 27).fillRect(38, 36, 8, 27)
          g.lineStyle(2, 0x816a45).lineBetween(19, 49, 45, 49)
        }
      })
    }
    this.texture('village-basket', 62, 58, (g) => {
      g.fillStyle(0x40583b, 0.18).fillEllipse(32, 49, 51, 15)
      g.lineStyle(5, 0xa87b47).strokeEllipse(31, 22, 34, 32)
      g.fillStyle(0xc99e5c); poly(g, [[8, 26], [54, 26], [49, 48], [14, 48]])
      g.lineStyle(2, 0x926d41)
      for (let y = 30; y < 48; y += 6) g.lineBetween(12, y, 50, y)
      for (let x = 17; x < 49; x += 8) g.lineBetween(x, 28, x, 47)
      g.fillStyle(0xe4c38b).fillRoundedRect(6, 24, 50, 6, 3)
    })
    this.texture('village-flowers', 64, 64, (g) => {
      g.fillStyle(0x486747, 0.15).fillEllipse(32, 53, 51, 14)
      g.lineStyle(3, C.leaf).lineBetween(31, 51, 17, 24).lineBetween(31, 51, 43, 19).lineBetween(31, 51, 31, 15)
      for (const [x, y, color] of [[17, 24, 0xe6a179], [42, 21, 0xf7e5ae], [30, 13, 0xd77768]]) {
        g.fillStyle(color).fillCircle(x - 6, y, 7).fillCircle(x + 6, y, 7).fillCircle(x, y - 6, 7).fillCircle(x, y + 6, 7)
        g.fillStyle(C.gold).fillCircle(x, y, 4)
      }
      g.fillStyle(0xead5a0); poly(g, [[19, 38], [43, 38], [35, 57], [28, 57]])
      g.fillStyle(0xb75f4b).fillRect(26, 47, 12, 4)
    })
    this.texture('village-cloth', 70, 57, (g) => {
      g.fillStyle(0x445d40, 0.17).fillEllipse(35, 48, 63, 14)
      g.fillStyle(0xc07359).fillRoundedRect(8, 16, 53, 31, 3)
      g.fillStyle(0xe8c387).fillRect(8, 19, 53, 6).fillRect(8, 37, 53, 5)
      g.lineStyle(2, 0x844d42)
      for (let x = 15; x < 60; x += 10) g.lineBetween(x, 16, x, 47)
      g.fillStyle(0xf3d6a5).fillRect(8, 26, 53, 3)
    })
    this.texture('village-talk', 40, 40, (g) => {
      g.fillStyle(C.ink, 0.15).fillRoundedRect(4, 6, 32, 26, 10)
      g.fillStyle(C.cream).fillRoundedRect(3, 3, 32, 25, 9)
      poly(g, [[12, 25], [13, 34], [22, 25]])
      g.fillStyle(C.ink).fillCircle(12, 15, 2).fillCircle(20, 15, 2).fillCircle(28, 15, 2)
    })
    this.texture('village-inspect', 34, 34, (g) => {
      g.fillStyle(C.cream).fillCircle(17, 17, 13)
      g.lineStyle(2.5, C.ink).strokeCircle(15, 14, 5).lineBetween(19, 18, 24, 24)
    })
    this.texture('village-arrow', 38, 38, (g) => {
      g.fillStyle(C.ink, 0.94).fillCircle(19, 19, 18)
      g.lineStyle(1.5, C.gold).strokeCircle(19, 19, 17)
      g.fillStyle(C.gold); poly(g, [[28, 19], [12, 10], [16, 19], [12, 28]])
    })
    this.createCraftTextures()
  }

  createCraftTextures() {
    this.texture('village-paddy-display', 92, 74, (g) => {
      g.fillStyle(0x6a7751, 0.18).fillEllipse(46, 65, 80, 15)
      g.fillStyle(0xaa8150).fillEllipse(46, 55, 71, 25)
      g.lineStyle(3, 0xe0bc79).strokeEllipse(46, 49, 70, 22)
      for (let i = 0; i < 9; i++) {
        const x = 22 + i * 5
        g.lineStyle(2, 0xa7954c).lineBetween(45, 54, x, 17 + i % 3 * 4)
        g.fillStyle(i % 2 ? 0xe5c16d : 0xcba754).fillEllipse(x, 17 + i % 3 * 4, 7, 14)
      }
      g.fillStyle(0xb4794c).fillRect(35, 46, 20, 5)
    })
    this.texture('village-rice-display', 82, 63, (g) => {
      g.fillStyle(0x526d4e, 0.17).fillEllipse(41, 54, 76, 14)
      g.fillStyle(0xb67f54).fillEllipse(41, 40, 68, 32)
      g.fillStyle(0xe3c89b).fillEllipse(41, 31, 68, 23)
      g.fillStyle(0xf2e8c7).fillEllipse(41, 28, 53, 15)
      for (let i = 0; i < 16; i++) {
        g.fillStyle(i % 2 ? 0xffffff : 0xdcd1ad).fillEllipse(20 + i * 13 % 43, 24 + i * 7 % 10, 6, 3)
      }
    })
    this.texture('village-loom-display', 156, 145, (g) => {
      // A small display model, not a complete instructional loom diagram.
      g.fillStyle(0x37573d, 0.16).fillEllipse(78, 133, 141, 17)
      g.fillStyle(0x956c46).fillRect(20, 18, 10, 117).fillRect(124, 18, 10, 117)
      g.fillStyle(0xb68b58).fillRect(16, 18, 122, 10).fillRect(16, 110, 122, 9)
      g.lineStyle(1, 0xe8d5a7)
      for (let x = 37; x < 123; x += 5) g.lineBetween(x, 29, x, 111)
      g.fillStyle(0x5d7995).fillRect(35, 70, 85, 40)
      g.lineStyle(3, 0xb8c9c1)
      for (let x = 41; x < 120; x += 13) g.lineBetween(x, 71, x, 109)
      for (let y = 76; y < 110; y += 10) g.lineBetween(36, y, 119, y)
      g.fillStyle(0xb48959); poly(g, [[45, 52], [78, 45], [110, 52], [78, 58]])
      g.fillStyle(0xe4bb71).fillEllipse(78, 52, 32, 6)
    })
    for (const shape of ['pot', 'jar']) {
      this.texture(`village-${shape}-display`, 88, 88, (g) => {
        g.fillStyle(0x3f5b3c, 0.17).fillEllipse(44, 79, 78, 16)
        this.drawClayObject(g, 44, 76, shape, 'lines', 1)
      })
    }
    this.texture('village-ansom-tray', 110, 72, (g) => {
      g.fillStyle(0x546a45, 0.16).fillEllipse(55, 62, 105, 16)
      g.fillStyle(0xb68f57).fillEllipse(55, 46, 101, 40)
      g.lineStyle(3, 0xd5b777).strokeEllipse(55, 43, 98, 33)
      for (let i = 0; i < 3; i++) {
        const x = 19 + i * 25
        g.fillStyle(i % 2 ? 0x607b47 : 0x789354).fillRoundedRect(x, 21, 22, 42, 8)
        g.lineStyle(2, 0xc6bd83).lineBetween(x + 1, 34, x + 21, 34).lineBetween(x + 1, 50, x + 21, 50)
      }
    })
  }

  drawClayObject(g, x, y, shape, pattern, scale = 1) {
    const sx = value => x + value * scale
    const sy = value => y + value * scale
    g.fillStyle(0xb77753)
    if (shape === 'pot') {
      g.fillRoundedRect(sx(-31), sy(-43), 62 * scale, 43 * scale, 18 * scale)
      g.lineStyle(5 * scale, 0x946248).strokeEllipse(sx(-30), sy(-31), 17 * scale, 18 * scale).strokeEllipse(sx(30), sy(-31), 17 * scale, 18 * scale)
      g.fillStyle(0xd19a6a).fillEllipse(x, sy(-43), 66 * scale, 13 * scale)
      g.fillStyle(0x8c5b42).fillEllipse(x, sy(-47), 13 * scale, 7 * scale)
    } else {
      g.fillEllipse(x, sy(-29), 56 * scale, 58 * scale).fillRect(sx(-13), sy(-65), 26 * scale, 27 * scale)
      g.fillStyle(0xd09b6d).fillEllipse(x, sy(-65), 31 * scale, 10 * scale)
      g.fillStyle(0x805742).fillEllipse(x, sy(-66), 21 * scale, 5 * scale)
    }
    g.lineStyle(2 * scale, 0xe5bc8b)
    if (pattern === 'triangles') {
      for (let i = -18; i <= 12; i += 12) g.beginPath().moveTo(sx(i), sy(-21)).lineTo(sx(i + 6), sy(-31)).lineTo(sx(i + 12), sy(-21)).strokePath()
    } else if (pattern === 'dots') {
      g.fillStyle(0xe5bc8b)
      for (let i = -18; i <= 18; i += 9) g.fillCircle(sx(i), sy(-27), 2.4 * scale)
    } else g.lineBetween(sx(-21), sy(-30), sx(21), sy(-30)).lineBetween(sx(-22), sy(-23), sx(22), sy(-23))
  }

  path(g, points, width = 90) {
    g.lineStyle(width + 9, 0xb5ad76, 0.6).beginPath().moveTo(...points[0])
    points.slice(1).forEach(([x, y]) => g.lineTo(x, y)); g.strokePath()
    g.lineStyle(width, C.sand).beginPath().moveTo(...points[0])
    points.slice(1).forEach(([x, y]) => g.lineTo(x, y)); g.strokePath()
    points.forEach(([x, y]) => g.fillStyle(C.sand).fillCircle(x, y, width / 2))
  }

  createVillage() {
    this.add.tileSprite(0, 0, WORLD.width, WORLD.height, 'village-grass').setOrigin(0)
    const g = this.add.graphics().setDepth(1)
    // Every area joins this compact path network. Decorative grass is walkable.
    this.path(g, [[280, 1040], [520, 1010], [970, 980], [1260, 1010]], 100)
    this.path(g, [[500, 1010], [470, 750], [650, 600], [955, 560], [1450, 500]], 82)
    this.path(g, [[950, 560], [960, 760], [1010, 990]], 85)
    this.path(g, [[1100, 1000], [1090, 880]], 72)
    this.path(g, [[1260, 1010], [1340, 880]], 65)
    this.path(g, [[650, 600], [430, 410]], 58)
    this.path(g, [[430, 410], [280, 415]], 52)
    this.path(g, [[280, 415], [390, 490], [355, 620], [470, 750]], 48)
    this.path(g, [[955, 560], [920, 360], [945, 225]], 55)
    this.path(g, [[955, 560], [1200, 650]], 55)
    this.path(g, [[630, 1010], [700, 875], [825, 990]], 56)
    this.path(g, [[825, 990], [950, 1120], [1100, 1210]], 53)
    this.path(g, [[1100, 1210], [1220, 1060]], 53)
    this.path(g, [[1100, 1210], [1100, 1290]], 53)
    this.path(g, [[500, 1010], [600, 1100], [600, 1190]], 50)
    this.path(g, [[600, 1190], [825, 1190], [900, 1350]], 48)
    this.path(g, [[900, 1350], [1100, 1290]], 48)
    this.path(g, [[1220, 1060], [1420, 1000]], 52)
    this.path(g, [[1340, 880], [1700, 880], [1700, 675]], 48)
    this.path(g, [[1100, 1000], [1040, 1070]], 47)
    g.fillStyle(0xb0b879).fillRoundedRect(95, 115, 700, 236, 26)
    g.fillStyle(0x778d58).fillRoundedRect(113, 128, 664, 201, 14)
    for (let row = 0; row < 8; row++) for (let column = 0; column < 28; column++) {
      const x = 130 + column * 23; const y = 148 + row * 23
      g.lineStyle(2, row % 2 ? 0xc3bd6f : 0xb6bd6a).lineBetween(x, y + 10, x - 5, y - 1).lineBetween(x, y + 10, x + 6, y - 3).lineBetween(x, y + 10, x, y - 6)
    }
    g.lineStyle(10, 0xb4a06d).lineBetween(333, 131, 333, 329).lineBetween(554, 131, 554, 329)
    g.fillStyle(0xcabb88).fillRoundedRect(1245, 152, 426, 390, 24)
    g.fillStyle(0xe4d4aa).fillRoundedRect(1265, 168, 388, 356, 17)
    g.lineStyle(1, 0xc2b38e, 0.55)
    for (let y = 180; y < 520; y += 38) g.lineBetween(1272, y, 1646, y)
    for (let x = 1280; x < 1648; x += 42) g.lineBetween(x, 175, x, 517)
    g.fillStyle(0x6d8d66).fillRoundedRect(1372, 601, 272, 242, 44)
    g.fillStyle(0x6b9e9a).fillRoundedRect(1385, 615, 245, 215, 34)
    g.fillStyle(0x83b1a6).fillRoundedRect(1397, 627, 217, 184, 32)
    g.lineStyle(2, 0xd9e8c9, 0.45)
    for (let i = 0; i < 13; i++) {
      const x = 1410 + (i * 41) % 160; const y = 650 + (i * 31) % 132
      g.lineBetween(x, y, x + 23, y)
    }
    for (const [x, y] of [[1420, 656], [1584, 778], [1455, 792]]) {
      g.fillStyle(0x527e60).fillEllipse(x, y, 25, 13)
      g.fillStyle(0xe8c0af).fillEllipse(x, y - 5, 10, 10)
    }
    g.fillStyle(0xd9c79a).fillEllipse(1120, 965, 440, 335)
    g.lineStyle(3, 0xb9a575).strokeEllipse(1120, 965, 398, 292)
    g.fillStyle(0xad8558).fillRoundedRect(995, 755, 180, 50, 5)
    g.fillStyle(0xceaa78).fillRoundedRect(989, 748, 192, 42, 5)
    g.lineStyle(2, 0xaf875b).lineBetween(996, 763, 1175, 763).lineBetween(996, 777, 1175, 777)
    // Small sitting mats show that the gathering is communal, without sacred loot.
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3
      const x = 1220 + Math.cos(a) * 91; const y = 1048 + Math.sin(a) * 49
      g.fillStyle(i % 2 ? 0xb88b63 : 0xc4ab77).fillEllipse(x, y, 36, 20)
      g.lineStyle(1, 0xe8d5aa).strokeEllipse(x, y, 29, 14)
    }
    this.add.image(280, 977, 'village-home').setOrigin(0.5, 1).setDepth(950)
    this.add.image(650, 470, 'village-market').setOrigin(0.5, 1).setDepth(460)
    this.add.image(1460, 414, 'village-pagoda').setOrigin(0.5, 1).setDepth(390)
    // Low display tables have real ground footprints; the approach is from the south.
    for (const [x, kind] of [[530, 'krama'], [780, 'sampot']]) {
      const table = this.add.graphics().setDepth(510)
      table.fillStyle(0x6a513b).fillRect(x - 36, 480, 8, 32).fillRect(x + 28, 480, 8, 32)
      table.fillStyle(0xb88b57).fillRoundedRect(x - 44, 466, 88, 30, 5)
      if (kind === 'krama') {
        table.fillStyle(0xb46152).fillRect(x - 31, 460, 61, 30)
        table.lineStyle(2, 0xf0d8b3)
        for (let i = -25; i < 31; i += 10) table.lineBetween(x + i, 460, x + i, 490)
        for (let y = 466; y < 490; y += 9) table.lineBetween(x - 31, y, x + 30, y)
      } else {
        table.fillStyle(0x826082).fillRoundedRect(x - 27, 452, 54, 39, 3)
        table.lineStyle(2, 0xe3ba75).lineBetween(x - 26, 463, x + 26, 463).lineBetween(x - 26, 484, x + 26, 484)
        for (let i = -18; i < 25; i += 12) { table.fillStyle(0xb28eab); poly(table, [[x + i, 468], [x + i + 4, 474], [x + i, 480], [x + i - 4, 474]]) }
      }
    }
    PALMS.forEach(({ x, y, scale }) => this.add.image(x, y + 10, 'village-palm').setOrigin(0.5, 1).setScale(scale).setDepth(y))
    this.drawGarden(g)
    this.createWorkspaces(g)
    this.createHeritageWorkspaces(g)
    this.celebration = this.add.graphics().setDepth(1300).setVisible(false)
    this.drawCelebration()
    this.exhibition = this.add.graphics().setDepth(1220)
    this.drawExhibition()
    this.heritageExhibition = this.add.graphics().setDepth(1045)
    this.drawHeritageExhibition()
    for (const entry of INTERACTIONS) {
      if (entry.kind === 'npc') {
        this.add.ellipse(entry.x, entry.y + 2, 34, 12, 0x37573d, 0.22).setDepth(entry.y - 1)
        const sprite = this.add.image(entry.x, entry.y + 6, `village-${entry.id}-0`).setOrigin(0.5, 1).setDepth(entry.y)
        if (entry.id === 'child') sprite.setScale(0.86)
        this.npcs.set(entry.id, sprite)
      } else if (entry.kind === 'item') {
        this.itemImages.set(entry.id, this.add.image(entry.x, entry.y + 2, `village-${entry.id}`).setOrigin(0.5, 1).setDepth(entry.y))
      }
      const offset = entry.kind === 'npc' ? 103 : entry.kind === 'item' ? 74 : 50
      const marker = this.add.image(entry.x, entry.y - offset, entry.kind === 'npc' ? 'village-talk' : 'village-inspect').setDepth(3000)
      const label = this.add.text(entry.x, entry.y + 18, LABELS[entry.id], { fontFamily: 'Arial, sans-serif', fontSize: '10px', fontStyle: 'bold', color: '#304e3f', backgroundColor: '#f1dfb1', padding: { x: 5, y: 3 } }).setOrigin(0.5).setDepth(2999)
      this.markers.set(entry.id, { marker, label, entry, offset })
    }
  }

  createWorkspaces(g) {
    // Flat work mats preserve every old walkable save position. No new solid wall
    // or building is introduced across an existing route.
    const workMat = (x, y, width, height) => {
      g.fillStyle(0xc4b27b).fillRoundedRect(x - width / 2, y - height / 2, width, height, 16)
      g.lineStyle(2, 0xe4d4a1).strokeRoundedRect(x - width / 2 + 5, y - height / 2 + 5, width - 10, height - 10, 13)
      g.lineStyle(1, 0xae9964, 0.45)
      for (let row = y - height / 2 + 13; row < y + height / 2 - 7; row += 9) g.lineBetween(x - width / 2 + 9, row, x + width / 2 - 9, row)
    }
    workMat(390, 490, 105, 68)
    workMat(355, 620, 105, 68)
    workMat(945, 225, 180, 95)
    workMat(1253, 603, 155, 83)
    workMat(630, 1010, 110, 75)
    workMat(825, 990, 110, 75)
    for (const id of ['paddy-display', 'rice-display', 'loom-display', 'pot-display', 'jar-display']) {
      const entry = INTERACTIONS.find(item => item.id === id)
      this.add.image(entry.x, entry.y + 2, `village-${id}`).setOrigin(0.5, 1).setDepth(entry.y - 2)
    }
    this.add.image(1253, 609, 'village-ansom-tray').setOrigin(0.5, 1).setDepth(603)
    // Clay lumps, a plain shaping board and thread spools are original props.
    g.fillStyle(0x976b4d).fillEllipse(748, 849, 36, 20)
    g.fillStyle(0xcda77a).fillEllipse(748, 844, 37, 12)
    g.fillStyle(0xb98561).fillEllipse(747, 842, 21, 15)
    for (const [x, color] of [[884, 0x5c7196], [906, 0xd1a34c], [928, 0xbe725c]]) {
      g.fillStyle(0xa78156).fillEllipse(x, 306, 16, 7).fillEllipse(x, 320, 16, 7)
      g.fillStyle(color).fillRect(x - 6, 306, 12, 14)
    }
    g.fillStyle(0xc0a773).fillRoundedRect(986, 1148, 230, 96, 13)
    g.lineStyle(2, 0xe2cf98).strokeRoundedRect(993, 1155, 216, 82, 10)
  }

  drawExhibition() {
    const collection = this.progress.collection || {}
    const sharedFood = this.progress.completed.includes('ansom')
    const signature = JSON.stringify([collection.weaving, collection.pottery, sharedFood])
    if (signature === this.exhibitionSignature) return
    this.exhibitionSignature = signature
    const g = this.exhibition.clear()
    // These samples belong to the fictional player; the geometric marks are not
    // named historical motifs or reproductions of religious objects.
    if (collection.weaving) {
      g.fillStyle(CLOTH_COLORS[collection.weaving.palette] || CLOTH_COLORS.gold).fillRoundedRect(1003, 1162, 83, 60, 4)
      g.lineStyle(3, 0xf3e4bb)
      for (let x = 1011; x < 1085; x += 14) g.lineBetween(x, 1163, x, 1221)
      for (let y = 1172; y < 1222; y += 12) g.lineBetween(1005, y, 1084, y)
      g.lineStyle(1, 0xf5e4b7)
      for (let x = 1009; x < 1085; x += 7) g.lineBetween(x, 1222, x, 1228)
    }
    if (collection.pottery) this.drawClayObject(g, 1157, 1219, collection.pottery.shape, collection.pottery.pattern, 0.86)
    if (sharedFood) {
      g.fillStyle(0xd4b47e).fillEllipse(1105, 1190, 43, 24)
      for (let i = 0; i < 3; i++) {
        g.fillStyle(i % 2 ? 0x698246 : 0x7b9350).fillRoundedRect(1088 + i * 11, 1174, 10, 25, 4)
        g.lineStyle(1, 0xe5cf91).lineBetween(1089 + i * 11, 1182, 1097 + i * 11, 1182).lineBetween(1089 + i * 11, 1191, 1097 + i * 11, 1191)
      }
    }
  }

  createHeritageWorkspaces(g) {
    // Learning props sit on flat mats. All old save positions and routes remain walkable.
    const mat = (x, y, width, height, color = 0xc3b784) => {
      g.fillStyle(color).fillRoundedRect(x - width / 2, y - height / 2, width, height, 12)
      g.lineStyle(2, 0xe9dcaf).strokeRoundedRect(x - width / 2 + 5, y - height / 2 + 5, width - 10, height - 10, 9)
    }
    mat(600, 1115, 156, 87)
    const music = this.add.graphics().setDepth(1143)
    // Simplified wooden-bar roneat, sralai and paired chhing display models.
    music.fillStyle(0x8f6044)
    poly(music, [[538, 1108], [551, 1135], [631, 1135], [644, 1108], [630, 1119], [552, 1119]])
    for (let i = 0; i < 9; i++) {
      music.fillStyle(i % 2 ? 0xd4a66a : 0xb78851).fillRoundedRect(550 + i * 9, 1096 + Math.abs(4 - i) * 2, 7, 25 - Math.abs(4 - i) * 2, 2)
    }
    music.lineStyle(2, 0x6f573c).lineBetween(564, 1081, 587, 1099).lineBetween(610, 1081, 587, 1099)
    music.fillStyle(0xd8bc80).fillCircle(564, 1081, 4).fillCircle(610, 1081, 4)
    music.fillStyle(0x77583c).fillRect(653, 1083, 7, 36)
    poly(music, [[651, 1115], [663, 1115], [668, 1128], [647, 1128]])
    music.fillStyle(0xcfaf73).fillRect(654, 1078, 5, 7)
    music.fillStyle(0x3e4833)
    for (let i = 0; i < 4; i++) music.fillCircle(656, 1091 + i * 6, 1.5)
    for (const [x, y] of [[642, 1141], [665, 1144]]) {
      music.fillStyle(0xba9148).fillEllipse(x, y, 21, 10)
      music.fillStyle(0xe6c374).fillEllipse(x, y - 2, 18, 8).fillCircle(x, y - 3, 3)
    }

    // A practice floor and ordinary audience benches, not a model of a ceremonial stage.
    mat(900, 1276, 168, 97, 0xb7ac8c)
    g.lineStyle(2, 0x8f7a62).strokeRect(827, 1238, 146, 73)
    g.lineStyle(1, 0x99886c, 0.7)
    for (let y = 1250; y < 1310; y += 14) g.lineBetween(829, y, 971, y)
    for (const x of [858, 900, 942]) {
      g.lineStyle(2, 0xe8d7aa).strokeCircle(x, 1275, 11)
      g.fillStyle(0x627d78).fillEllipse(x - 4, 1275, 5, 10).fillEllipse(x + 4, 1275, 5, 10)
    }
    g.fillStyle(0x8c654b).fillRoundedRect(817, 1321, 43, 10, 3).fillRoundedRect(940, 1321, 43, 10, 3)
    g.fillStyle(0x9b7751).fillRect(967, 1207, 5, 28)
    g.fillStyle(0xe0cd9b).fillRoundedRect(947, 1194, 43, 27, 3)
    g.lineStyle(2, 0x7b775b).lineBetween(953, 1202, 982, 1202).lineBetween(953, 1209, 978, 1209)

    mat(1420, 922, 160, 92, 0xb6ab86)
    const shadow = this.add.graphics().setDepth(957)
    shadow.fillStyle(0x7f6047).fillRect(1348, 835, 7, 127).fillRect(1485, 835, 7, 127)
    shadow.fillStyle(0xeee0b8).fillRoundedRect(1357, 838, 126, 99, 5)
    shadow.lineStyle(3, 0xb9a575).strokeRoundedRect(1357, 838, 126, 99, 5)
    // A new story's generic tree, bird and friends; no sacred leather figure is reproduced.
    shadow.fillStyle(0x526054).fillRect(1380, 885, 6, 41).fillCircle(1384, 874, 20).fillCircle(1372, 884, 15).fillCircle(1397, 885, 15)
    shadow.lineStyle(3, 0x526054).beginPath().moveTo(1418, 866).lineTo(1428, 873).lineTo(1438, 866).strokePath()
    for (const x of [1421, 1450]) {
      shadow.fillStyle(0x526054).fillCircle(x, 896, 7).fillRoundedRect(x - 6, 904, 12, 15, 4)
      shadow.lineStyle(3, 0x526054).lineBetween(x - 3, 916, x - 6, 928).lineBetween(x + 3, 916, x + 6, 928)
    }

    // The learning boat is a small model on dry land east of the pond.
    mat(1702, 583, 125, 78, 0xb3c0a3)
    const boat = this.add.graphics().setDepth(617)
    boat.fillStyle(0x6f513c)
    poly(boat, [[1648, 578], [1660, 599], [1741, 599], [1756, 578], [1738, 588], [1667, 588]])
    boat.fillStyle(0xba8751)
    poly(boat, [[1654, 578], [1670, 583], [1737, 583], [1751, 578], [1738, 594], [1668, 594]])
    for (const x of [1680, 1701, 1722]) {
      boat.lineStyle(3, 0xe2bd7a).lineBetween(x, 579, x, 594)
      boat.lineStyle(3, 0x8a6744).lineBetween(x - 9, 566, x + 10, 605)
      boat.fillStyle(0xbe965e).fillEllipse(x + 10, 605, 9, 15)
    }
    boat.fillStyle(0x7a7153).fillRect(1646, 617, 112, 5)

    mat(1040, 1024, 150, 69, 0xc6b786)
    this.add.text(1040, 990, '9  ·  10  ·  11  ·  12', { fontFamily: 'Arial, sans-serif', fontSize: '10px', fontStyle: 'bold', color: '#3c5a48' }).setOrigin(0.5).setDepth(1046)
  }

  drawHeritageExhibition() {
    const quests = ['instruments', 'performance', 'shadow-story', 'water-festival']
    const completed = quests.map(id => this.progress.completed.includes(id))
    const signature = completed.join(',')
    if (signature === this.heritageSignature) return
    this.heritageSignature = signature
    const g = this.heritageExhibition.clear()
    // Four learning cards fill as the chapter advances; they are not religious rewards.
    completed.forEach((done, index) => {
      const x = 982 + index * 30
      g.fillStyle(done ? [0x777397, 0xbf8c65, 0x64868b, 0x518b79][index] : 0x9f9f7b).fillRoundedRect(x, 1004, 25, 34, 4)
      g.lineStyle(1, 0xe9d7a5).strokeRoundedRect(x, 1004, 25, 34, 4)
      if (done) g.lineStyle(2.5, 0xffedc5).beginPath().moveTo(x + 6, 1020).lineTo(x + 11, 1026).lineTo(x + 20, 1014).strokePath()
    })
    if (completed.every(Boolean)) {
      g.lineStyle(2, 0x96744c).lineBetween(963, 970, 1117, 970)
      for (let i = 0; i < 7; i++) {
        const x = 969 + i * 21
        g.fillStyle([0xd6a35f, 0x729b8d, 0xb78b92][i % 3])
        poly(g, [[x, 970], [x + 16, 970], [x + 8, 986]])
      }
    }
  }

  drawGarden(g) {
    // All garden decoration is flat and walkable. Solid palms are in map.js.
    for (let i = 0; i < 75; i++) {
      const x = 80 + (i * 173) % 1630; const y = 80 + (i * 271) % 1220
      if ((x > 440 && x < 1260 && y > 420 && y < 1110) || (x > 1300 && y < 860) || (x < 820 && y < 400)) continue
      g.fillStyle(0x6e8c57, 0.7).fillEllipse(x, y, 21, 10)
      g.fillStyle(i % 3 ? 0xe9d599 : 0xd18a68).fillCircle(x - 4, y - 5, 3).fillCircle(x + 4, y - 7, 3)
    }
    // Village boundary shrubs stay flat; the world bounds themselves stop movement.
    for (let x = 25; x < WORLD.width; x += 65) {
      g.fillStyle(0x719158).fillEllipse(x, 23, 76, 33).fillEllipse(x, 1375, 80, 31)
      g.fillStyle(0x83a262).fillEllipse(x - 10, 18, 48, 22).fillEllipse(x - 10, 1368, 53, 20)
    }
    for (let y = 65; y < WORLD.height - 30; y += 65) g.fillStyle(0x75965b).fillEllipse(22, y, 34, 73).fillEllipse(1775, y, 34, 73)
    for (const [x, y] of [[119, 710], [1300, 1130], [1360, 1160], [1180, 570]]) {
      g.fillStyle(0x7d9559).fillEllipse(x, y, 74, 32)
      for (let i = 0; i < 7; i++) { g.fillStyle(i % 2 ? 0xefcb88 : 0xd68f77).fillCircle(x - 24 + i * 8, y - (i % 3) * 5, 4) }
    }
  }

  drawCelebration() {
    const g = this.celebration
    g.lineStyle(3, 0x856849).lineBetween(932, 770, 932, 1000).lineBetween(1290, 770, 1290, 1000)
    g.lineStyle(2, 0x7e7250).beginPath().moveTo(932, 770).lineTo(1110, 798).lineTo(1290, 770).strokePath()
    for (let i = 0; i < 12; i++) {
      const x = 940 + i * 29; const y = 773 + Math.sin(i / 11 * Math.PI) * 24
      g.fillStyle([0xd88662, 0xe7c36a, 0x719d8a][i % 3]); poly(g, [[x, y], [x + 23, y + 2], [x + 10, y + 25]])
    }
    g.fillStyle(0xe6c281).fillRoundedRect(1000, 748, 170, 44, 4)
    g.lineStyle(3, 0xc77959).lineBetween(1005, 754, 1166, 754).lineBetween(1005, 785, 1166, 785)
    for (let x = 1020; x < 1165; x += 35) {
      g.fillStyle(0xc38e5b).fillEllipse(x, 766, 23, 14)
      g.fillStyle(0xf3da9b).fillCircle(x - 4, 761, 6).fillCircle(x + 5, 763, 5)
    }
    for (const [x, y] of [[962, 842], [1270, 842], [990, 1090], [1380, 1050]]) {
      g.fillStyle(0xb58053).fillRoundedRect(x - 12, y, 24, 22, 4)
      g.fillStyle(0x739357).fillEllipse(x, y - 4, 36, 23)
      g.fillStyle(0xf2c677).fillCircle(x - 9, y - 8, 6).fillCircle(x + 8, y - 6, 6)
      g.fillStyle(0xe49c80).fillCircle(x, y - 15, 7)
    }
  }

  releaseInput() {
    this.virtualInput = { x: 0, y: 0 }
    this.velocity = { x: 0, y: 0 }
    this.input.keyboard.resetKeys()
  }

  onCommand(command) {
    if (!command || typeof command !== 'object') return
    if (command.type === 'language') {
      this.language = normalizeLanguage(command.language)
      for (const { label, entry } of this.markers.values()) {
        label.setText(this.language === 'km' ? entry.name : LABELS[entry.id])
        label.setStyle({ fontFamily: this.language === 'km' ? '"Noto Sans Khmer", "Khmer OS", sans-serif' : 'Arial, sans-serif', fontSize: this.language === 'km' ? '12px' : '10px' })
      }
    } else if (command.type === 'move') {
      if (!this.blocked) this.virtualInput = { x: Number.isFinite(command.x) ? Phaser.Math.Clamp(command.x, -1, 1) : 0, y: Number.isFinite(command.y) ? Phaser.Math.Clamp(command.y, -1, 1) : 0 }
    } else if (command.type === 'block') {
      this.blocked = command.blocked !== false
      this.releaseInput()
    } else if (command.type === 'release') this.releaseInput()
    else if (command.type === 'load') {
      this.position = safePosition(command.position)
      this.releaseInput()
      this.player.setPosition(this.position.x, this.position.y + 6)
      this.cameras.main.centerOn(this.position.x, this.position.y)
      this.publish(true)
    } else if (command.type === 'progress') {
      this.updateAppearance(command.appearance)
      this.progress = { completed: Array.isArray(command.completed) ? command.completed : [], items: Array.isArray(command.items) ? command.items : [], delivered: command.delivered === true, collection: command.collection && typeof command.collection === 'object' ? command.collection : {}, targetId: command.targetId || null }
      for (const [id, image] of this.itemImages) image.setVisible(!this.progress.items.includes(id) && !this.progress.delivered)
      this.celebration.setVisible(this.progress.delivered || this.progress.completed.includes('preparation') || this.progress.completed.includes('scarf'))
      this.drawExhibition()
      this.drawHeritageExhibition()
      this.publish(true)
    } else if (command.type === 'interact') this.interact()
  }

  interact() {
    if (this.blocked) return
    const nearby = findNearby(this.position, this.hiddenItems())
    if (!nearby) return
    // Block synchronously before crossing into React, so a held key cannot reopen.
    this.blocked = true
    this.releaseInput()
    this.game.events.emit(VILLAGE_INTERACT, { id: nearby.id })
  }

  hiddenItems() { return this.progress.delivered ? ['flowers', 'basket', 'cloth'] : this.progress.items }

  resizeWorld() {
    const camera = this.cameras.main
    const fit = Phaser.Math.Clamp(Math.min(this.scale.width / 900, this.scale.height / 570), 0.68, 1.1)
    camera.setZoom(Math.max(fit, this.scale.width / WORLD.width, this.scale.height / WORLD.height))
    camera.centerOn(this.position.x, this.position.y)
  }

  update(time, delta) {
    const pausePressed = freshPress(this.keys.ESC) || freshPress(this.keys.P)
    const interactPressed = freshPress(this.keys.E) || freshPress(this.keys.SPACE)
    if (!this.blocked && pausePressed) { this.blocked = true; this.releaseInput(); this.game.events.emit(VILLAGE_PAUSE) }
    if (!this.blocked && interactPressed) this.interact()
    const dt = Math.min(delta, 70) / 1000
    let dx = 0; let dy = 0
    if (!this.blocked) {
      dx = Number(this.keys.D.isDown || this.cursors.right.isDown) - Number(this.keys.A.isDown || this.cursors.left.isDown) + this.virtualInput.x
      dy = Number(this.keys.S.isDown || this.cursors.down.isDown) - Number(this.keys.W.isDown || this.cursors.up.isDown) + this.virtualInput.y
    }
    const length = Math.hypot(dx, dy)
    if (length > 1) { dx /= length; dy /= length }
    const blend = Math.min(1, dt * 18)
    this.velocity.x = Phaser.Math.Linear(this.velocity.x, dx * 205, blend)
    this.velocity.y = Phaser.Math.Linear(this.velocity.y, dy * 205, blend)
    if (Math.abs(this.velocity.x) < 0.1) this.velocity.x = 0
    if (Math.abs(this.velocity.y) < 0.1) this.velocity.y = 0
    this.position = movePosition(this.position, this.velocity.x * dt, this.velocity.y * dt)
    const moving = Math.hypot(this.velocity.x, this.velocity.y) > 8
    if (moving) this.walkTime += dt
    const frame = moving && !this.reducedMotion ? 1 + Math.floor(this.walkTime * 8) % 2 : 0
    this.player.setTexture(`${this.playerTexturePrefix}-${frame}`).setPosition(this.position.x, this.position.y + 6).setDepth(this.position.y)
    if (dx !== 0) this.player.setFlipX(dx < 0)
    this.playerShadow.setPosition(this.position.x, this.position.y + 2).setDepth(this.position.y - 1)
    const nearby = findNearby(this.position, this.hiddenItems())
    this.nearRing.setVisible(Boolean(nearby) && !this.blocked)
    if (nearby) this.nearRing.setPosition(nearby.x, nearby.y + 3)
    for (const [id, { marker, label, entry, offset }] of this.markers) {
      const visible = entry.kind !== 'item' || !this.hiddenItems().includes(id)
      const target = this.progress.targetId === id
      const near = nearby?.id === id
      marker.setVisible(visible).setTint(target ? C.gold : 0xffffff).setScale(near || target ? 1.12 : 0.85)
      marker.y = entry.y - offset + (this.reducedMotion || this.blocked ? 0 : Math.sin(time / 650 + entry.x) * 2)
      label.setVisible(visible && (near || target || entry.kind === 'display')).setAlpha(near || target ? 1 : 0.85)
    }
    this.updateDirection()
    if (time > this.nextPublish) { this.nextPublish = time + 120; this.publish() }
  }

  updateDirection() {
    const target = INTERACTIONS.find((entry) => entry.id === this.progress.targetId)
    if (!target || this.blocked) { this.targetArrow.setVisible(false); this.targetDistance.setVisible(false); return }
    const camera = this.cameras.main
    const screenX = (target.x - camera.worldView.x) * camera.zoom
    const screenY = (target.y - camera.worldView.y - 30) * camera.zoom
    const offscreen = screenX < 38 || screenY < 45 || screenX > camera.width - 38 || screenY > camera.height - 45
    this.targetArrow.setVisible(offscreen); this.targetDistance.setVisible(offscreen)
    if (!offscreen) return
    const x = Phaser.Math.Clamp(screenX, 32, camera.width - 32)
    const y = Phaser.Math.Clamp(screenY, 42, camera.height - 55)
    this.targetArrow.setPosition(x, y).setRotation(Math.atan2(screenY - camera.height / 2, screenX - camera.width / 2))
    this.targetDistance.setPosition(x, y + 29).setText(`${Math.round(Math.hypot(target.x - this.position.x, target.y - this.position.y) / 10)} m`)
  }

  publish(force = false) {
    const nearby = findNearby(this.position, this.hiddenItems())
    const state = { x: Math.round(this.position.x * 10) / 10, y: Math.round(this.position.y * 10) / 10, nearby: nearby?.id || null, zone: zoneAt(this.position) }
    const signature = JSON.stringify(state)
    if (force || signature !== this.lastSignature) { this.lastSignature = signature; this.game.events.emit(VILLAGE_STATE, state) }
  }

  shutdown() {
    this.game.events.off(VILLAGE_COMMAND, this.commandHandler)
    this.scale.off(Phaser.Scale.Events.RESIZE, this.resizeHandler)
    this.releaseInput()
    this.input.keyboard.removeAllKeys(true)
    this.itemImages.clear(); this.npcs.clear(); this.markers.clear()
  }
}
