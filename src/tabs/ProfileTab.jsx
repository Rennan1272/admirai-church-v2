import { useRef } from 'react'
import { ROLE_LABELS } from '../data/initialData.js'
import { initials, formatBirthDate } from '../utils/helpers.js'
import Logo from '../components/Logo.jsx'
import s from './ProfileTab.module.css'

export default function ProfileTab({ user, onUpdateUser, onBack }) {
  const fileRef = useRef()

  const handlePhoto = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => onUpdateUser({ ...user, photo: ev.target.result })
    reader.readAsDataURL(file)
  }

  return (
    <div className={s.wrap}>
      <div className={s.header}>
        <button className={s.backBtn} onClick={onBack}>← Voltar</button>
        <span className={s.pageTitle}>MEU PERFIL</span>
      </div>

      {/* Avatar */}
      <div className={s.avatarSection}>
        <div className={s.avatarWrap} onClick={() => fileRef.current.click()}>
          {user.photo
            ? <img src={user.photo} alt="foto" className={s.avatarImg} />
            : <div className={s.avatarPlaceholder}>{initials(user.name)}</div>
          }
          <div className={s.editOverlay}>📷</div>
        </div>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />
        <p className={s.photoHint}>Toque para alterar a foto</p>
      </div>

      {/* Info card */}
      <div className={s.card}>
        <h3 className={s.cardTitle}>INFORMAÇÕES</h3>
        <div className={s.row}><span className={s.label}>Nome</span><span className={s.value}>{user.name}</span></div>
        <div className={s.row}><span className={s.label}>Idade</span><span className={s.value}>{user.age} anos</span></div>
        <div className={s.row}><span className={s.label}>Nascimento</span><span className={s.value}>{formatBirthDate(user.birthDate)}</span></div>
        <div className={s.row}><span className={s.label}>Função</span><span className={s.value}>{ROLE_LABELS[user.role]}</span></div>
        <div className={s.row}><span className={s.label}>Setor</span><span className={s.value}>{user.sector}</span></div>
        <div className={s.row}><span className={s.label}>Usuário</span><span className={s.value}>@{user.username}</span></div>
      </div>

      {/* Member card */}
      <div className={s.memberCard}>
        <div className={s.memberCardHeader}>
          <Logo size={32} />
          <div>
            <div className={s.churchName}>ADMIRAI</div>
            <div className={s.churchSub}>CARTEIRINHA DE MEMBRO</div>
          </div>
        </div>
        <div className={s.memberCardBody}>
          <div className={s.memberCardAvatar}>
            {user.photo
              ? <img src={user.photo} alt="foto" className={s.memberCardAvatarImg} />
              : <div className={s.memberCardAvatarPlaceholder}>{initials(user.name)}</div>
            }
          </div>
          <div className={s.memberCardInfo}>
            <div className={s.memberCardName}>{user.name}</div>
            <div className={s.memberCardRole}>{ROLE_LABELS[user.role]}</div>
            <div className={s.memberCardDetail}>Setor: {user.sector}</div>
            {user.birthDate && <div className={s.memberCardDetail}>Nasc: {formatBirthDate(user.birthDate)}</div>}
          </div>
        </div>
        <div className={s.memberCardFooter}>
          <div className={s.barcode}>
            {Array.from({ length: 30 }).map((_, i) => (
              <div key={i} className={s.bar} style={{ height: i % 3 === 0 ? 28 : i % 2 === 0 ? 20 : 24 }} />
            ))}
          </div>
          <div className={s.memberId}>ID #{String(user.id).padStart(6, '0')}</div>
        </div>
      </div>
    </div>
  )
}
