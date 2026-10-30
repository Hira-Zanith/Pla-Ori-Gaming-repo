import { useVillageLanguage } from './languageContext.js'
import { Check, Lock, RotateCcw, Trophy } from 'lucide-react'
import { REPLAY_GAMES } from './profile.js'
import { QUESTS } from './progress.js'
import './ProgressMenus.css'

export function AchievementsMenu({ achievements, onClose, Modal }) {
  const { localize } = useVillageLanguage()
  return localize(<Modal title="សមិទ្ធផល" label={`${achievements.filter(item => item.unlocked).length}/${achievements.length} បានបញ្ចប់`} onClose={onClose} wide>
    <p>សមិទ្ធផលគណនាពីដំណើររបស់អ្នក។ បេសកកម្ម និងកំណត់ត្រាក្នុង Save ចាស់ក៏រាប់ផងដែរ។</p>
    <div className="village-progress-cards">{achievements.map(item => <article key={item.id} className={item.unlocked ? 'is-earned' : ''}>
      <div className="village-progress-title">{item.unlocked ? <Trophy size={22} /> : <Lock size={20} />}<h3>{item.title}</h3></div>
      <p>{item.description}</p><progress value={item.current} max={item.total} aria-label={`${item.title} ${item.current}/${item.total}`} />
      <p className="village-progress-count">{item.unlocked ? 'បានបញ្ចប់' : 'កំពុងរៀន'} · {item.current}/{item.total}</p><small>រង្វាន់៖ {item.rewardText}</small>
    </article>)}</div><button className="village-secondary" onClick={onClose}>ត្រឡប់</button>
  </Modal>)
}

export function ReplayMenu({ progress, onSelect, onClose, Modal }) {
  const { localize } = useVillageLanguage()
  return localize(<Modal title="លេងសកម្មភាពម្ដងទៀត" label={`${progress.replays.length}/${REPLAY_GAMES.length} បានលេងចប់ម្ដងទៀត`} onClose={onClose} wide>
    <p>ជ្រើសសកម្មភាពដែលបានបើក។ មិនកំណត់ពេល និងមិនប្ដូរបេសកកម្ម ឬស្នាដៃដើមទេ។ ចាកចេញពាក់កណ្ដាលមិនរាប់ថាបានបញ្ចប់។</p>
    <div className="village-progress-cards">{REPLAY_GAMES.map(game => {
      const unlocked = progress.completed.includes(game.questId)
      const completed = progress.replays.includes(game.id)
      const quest = QUESTS.find(item => item.id === game.questId)
      return <article key={game.id} className={completed ? 'is-earned' : ''}><div className="village-progress-title">{completed ? <Check size={21} /> : unlocked ? <RotateCcw size={21} /> : <Lock size={20} />}<h3>{game.title}</h3></div>
        <p>{completed ? 'បានលេងចប់ម្ដងទៀត។ អាចលេងបានគ្រប់ពេល។' : unlocked ? 'បានបើកសម្រាប់ការរៀនម្ដងទៀត។' : `បញ្ចប់បេសកកម្ម «${quest.title}» ដើម្បីបើក។`}</p>
        <button className="village-secondary" disabled={!unlocked} aria-label={`លេងម្ដងទៀត៖ ${game.title}`} onClick={() => onSelect(game.id)}><RotateCcw size={16} />{unlocked ? 'លេងម្ដងទៀត' : 'មិនទាន់បើក'}</button>
      </article>
    })}</div><button className="village-secondary" onClick={onClose}>ត្រឡប់</button>
  </Modal>)
}
