
import { useEffect, useRef } from 'react'
import Phaser from 'phaser'

class SurvivalScene extends Phaser.Scene {
  constructor() {
    super('SurvivalScene')
  }

  create() {
    this.gameOver = false
    this.health = 100
    this.survivalTime = 0
    this.lastHitAt = 0
    this.enemySpeed = 65

    const { width, height } = this.scale

    // Background
    this.cameras.main.setBackgroundColor('#07130f')

    const forest = this.add.graphics()
    forest.lineStyle(1, 0x163326, 0.45)

    for (let x = 0; x < width; x += 40) {
      forest.lineBetween(x, 0, x, height)
    }

    for (let y = 0; y < height; y += 40) {
      forest.lineBetween(0, y, width, y)
    }

    // Forest decorations
    for (let i = 0; i < 45; i++) {
      const x = Phaser.Math.Between(20, width - 20)
      const y = Phaser.Math.Between(20, height - 20)

      this.add.circle(
        x,
        y,
        Phaser.Math.Between(8, 18),
        0x123d29,
        0.7
      ).setDepth(0)
    }

    // Player
    this.player = this.add.circle(
      width / 2,
      height / 2,
      13,
      0x37e6d0
    ).setDepth(2)

    this.physics.add.existing(this.player)
    this.player.body.setCircle(13)
    this.player.body.setCollideWorldBounds(true)
    this.player.body.setDamping(true)
    this.player.body.setDrag(0.82)
    this.player.body.setMaxVelocity(220)

    // Keyboard controls
    this.cursors = this.input.keyboard.createCursorKeys()

    this.keys = this.input.keyboard.addKeys({
      up: 'W',
      down: 'S',
      left: 'A',
      right: 'D',
      restart: 'R'
    })

    // Enemies
    this.enemies = this.physics.add.group()

    this.physics.add.overlap(
      this.player,
      this.enemies,
      this.hitPlayer,
      undefined,
      this
    )

    // HUD
    const hudStyle = {
      fontFamily: 'Arial, sans-serif',
      fontSize: '18px',
      color: '#ffffff',
      backgroundColor: '#101c19',
      padding: { x: 12, y: 9 }
    }

    this.healthText = this.add.text(
      18, 18, '', hudStyle
    ).setDepth(10).setScrollFactor(0)

    this.timeText = this.add.text(
      18, 58, '', hudStyle
    ).setDepth(10).setScrollFactor(0)

    this.add.text(
      width - 18,
      20,
      'LAST SURVIVOR',
      {
        fontFamily: 'Arial, sans-serif',
        fontSize: '16px',
        color: '#37e6d0',
        fontStyle: 'bold'
      }
    ).setOrigin(1, 0).setDepth(10)

    this.updateHUD()

    // Survival timer
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        if (!this.gameOver) {
          this.survivalTime += 1
          this.updateHUD()
        }
      }
    })

    // Spawn enemies
    this.spawnEvent = this.time.addEvent({
      delay: 1800,
      loop: true,
      callback: this.spawnEnemy,
      callbackScope: this
    })

    // Instructions
    this.add.text(
      width / 2,
      height - 22,
      'MOVE: WASD / ARROW KEYS',
      {
        fontFamily: 'Arial, sans-serif',
        fontSize: '12px',
        color: '#8fa99c'
      }
    ).setOrigin(0.5).setDepth(10)
  }

  spawnEnemy() {
    if (this.gameOver) return

    const { width, height } = this.scale
    const side = Phaser.Math.Between(0, 3)

    let x
    let y

    if (side === 0) {
      x = Phaser.Math.Between(0, width)
      y = 0
    } else if (side === 1) {
      x = width
      y = Phaser.Math.Between(0, height)
    } else if (side === 2) {
      x = Phaser.Math.Between(0, width)
      y = height
    } else {
      x = 0
      y = Phaser.Math.Between(0, height)
    }

    const enemy = this.add.circle(x, y, 12, 0xff5378)

    this.physics.add.existing(enemy)
    enemy.body.setCircle(12)
    enemy.body.setCollideWorldBounds(true)

    this.enemies.add(enemy)
  }

  hitPlayer() {
    if (this.gameOver) return

    const now = this.time.now

    // Prevent damage on every frame
    if (now - this.lastHitAt < 900) return

    this.lastHitAt = now
    this.health = Math.max(0, this.health - 15)

    this.cameras.main.shake(100, 0.004)
    this.updateHUD()

    if (this.health <= 0) {
      this.endGame()
    }
  }

  updateHUD() {
    const minutes = Math.floor(this.survivalTime / 60)
    const seconds = this.survivalTime % 60

    this.healthText.setText(
      `❤️ HEALTH: ${this.health}%`
    )

    this.timeText.setText(
      `⏱ SURVIVED: ${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    )
  }

  endGame() {
    if (this.gameOver) return

    this.gameOver = true
    this.physics.pause()
    this.spawnEvent.remove()

    const { width, height } = this.scale

    this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0x020806,
      0.82
    ).setDepth(20)

    this.add.text(
      width / 2,
      height / 2 - 70,
      'GAME OVER',
      {
        fontFamily: 'Arial, sans-serif',
        fontSize: '46px',
        fontStyle: 'bold',
        color: '#ff5378'
      }
    ).setOrigin(0.5).setDepth(21)

    this.add.text(
      width / 2,
      height / 2 - 12,
      `You survived ${this.survivalTime} seconds`,
      {
        fontFamily: 'Arial, sans-serif',
        fontSize: '18px',
        color: '#ffffff'
      }
    ).setOrigin(0.5).setDepth(21)

    const restart = this.add.text(
      width / 2,
      height / 2 + 55,
      '↻  PLAY AGAIN',
      {
        fontFamily: 'Arial, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#07130f',
        backgroundColor: '#37e6d0',
        padding: { x: 22, y: 14 }
      }
    ).setOrigin(0.5).setDepth(21)

    restart.setInteractive({ useHandCursor: true })

    restart.on('pointerdown', () => {
      this.scene.restart()
    })
  }

  update() {
    if (this.gameOver) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.restart)) {
        this.scene.restart()
      }
      return
    }

    const body = this.player.body
    const speed = 190

    let vx = 0
    let vy = 0

    if (this.cursors.left.isDown || this.keys.left.isDown) {
      vx = -speed
    } else if (
      this.cursors.right.isDown ||
      this.keys.right.isDown
    ) {
      vx = speed
    }

    if (this.cursors.up.isDown || this.keys.up.isDown) {
      vy = -speed
    } else if (
      this.cursors.down.isDown || this.keys.down.isDown
    ) {
      vy = speed
    }

    // Normalize diagonal movement
    const movement = new Phaser.Math.Vector2(vx, vy)

    if (movement.length() > 0) {
      movement.normalize().scale(speed)
    }

    body.setAcceleration(movement.x * 5, movement.y * 5)

    // Enemies chase the player
    this.enemies.children.iterate((enemy) => {
      if (!enemy || !enemy.body) return

      this.physics.moveToObject(
        enemy,
        this.player,
        this.enemySpeed + Math.min(this.survivalTime, 80)
      )
    })
  }
}

export default function SurvivalGame() {
  const gameContainer = useRef(null)

  useEffect(() => {
    if (!gameContainer.current) return

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: gameContainer.current,
      width: 960,
      height: 600,
      backgroundColor: '#07130f',
      physics: {
        default: 'arcade',
        arcade: {
          debug: false
        }
      },
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
      },
      scene: SurvivalScene
    })

    return () => {
      game.destroy(true)
    }
  }, [])

  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#07090e',
        color: '#ffffff',
        padding: '24px',
        fontFamily: 'Arial, sans-serif'
      }}
    >
      <div
        style={{
          maxWidth: '1100px',
          margin: '0 auto'
        }}
      >
        <a
          href="/games/last-survivor"
          style={{
            color: '#37e6d0',
            textDecoration: 'none'
          }}
        >
          ← Back to Game Details
        </a>

        <h1 style={{ marginBottom: '8px' }}>
          LAST <span style={{ color: '#37e6d0' }}>SURVIVOR</span>
        </h1>

        <p style={{ color: '#a4a8b5' }}>
          Survive the forest. Avoid the enemies. Stay alive!
        </p>

        <div
          ref={gameContainer}
          style={{
            width: '100%',
            maxWidth: '960px',
            margin: '24px auto',
            border: '1px solid #24372f',
            borderRadius: '12px',
            overflow: 'hidden',
            background: '#07130f'
          }}
        />

        <p style={{ color: '#a4a8b5', textAlign: 'center' }}>
          Use WASD or Arrow Keys to move. Avoid the red enemies.
          Press R to restart after Game Over.
        </p>
      </div>
    </main>
  )
}
