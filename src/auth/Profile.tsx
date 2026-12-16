import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Warning } from '@phosphor-icons/react'
import { AuthScreen } from './AuthUI'
import CropModal from './CropModal'
import { DEMO, useStore } from '../store'
import './profile.css'

const MAX_BYTES = 5 * 1024 * 1024

function UserGlyph() {
  return (
    <svg width="45" height="45" viewBox="0 0 45 45" fill="none" aria-hidden="true">
      <circle cx="22.5" cy="14.5" r="7.6" stroke="#808080" strokeWidth="3.4" />
      <path
        d="M9.6 37.2c0-5.6 4.6-8.9 12.9-8.9s12.9 3.3 12.9 8.9c0 .8-.6 1.3-1.4 1.3H11c-.8 0-1.4-.5-1.4-1.3z"
        stroke="#808080"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
    </svg>
  )
}

type CropState = { src: string } | { failed: true } | null

/** 3f — Profile Completion (Creator) */
export default function Profile() {
  const { state, set } = useStore()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)
  const p = state.profile
  const [first, setFirst] = useState(p.firstName)
  const [last, setLast] = useState(p.lastName)
  const [username, setUsername] = useState(p.username)
  const [photo, setPhoto] = useState<string | null>(p.photo)
  const [photoError, setPhotoError] = useState('')
  const [usernameTaken, setUsernameTaken] = useState(false)
  const [crop, setCrop] = useState<CropState>(null)
  const lastFile = useRef<File | null>(null)

  if (!state.signedIn) return <Navigate to="/signin" replace />

  const pick = () => fileRef.current?.click()

  const readFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const src = String(reader.result)
      const probe = new Image()
      probe.onload = () => setCrop({ src })
      probe.onerror = () => setCrop({ failed: true })
      probe.src = src
    }
    reader.onerror = () => setCrop({ failed: true })
    reader.readAsDataURL(file)
  }

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      setPhotoError('This file type isn’t supported. Please use a PNG or JPG under 5MB.')
      return
    }
    if (file.size > MAX_BYTES) {
      setPhotoError('This file is too large. Please use a PNG or JPG under 5MB.')
      return
    }
    setPhotoError('')
    lastFile.current = file
    readFile(file)
  }

  const filled = first.trim() && last.trim() && username.trim()
  const slug = username.trim() || 'username'

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!photo) {
      setPhotoError('A profile photo is required')
      return
    }
    if (username.trim().toLowerCase() === DEMO.takenUsername && state.email !== DEMO.existingEmail) {
      setUsernameTaken(true)
      return
    }
    set({
      profile: { firstName: first.trim(), lastName: last.trim(), username: username.trim(), photo },
    })
    navigate('/onboarding/website')
  }

  const suggestions = [
    `${username.trim().toLowerCase()}.${last.trim().toLowerCase() || 'creator'}`,
    `${username.trim().toLowerCase()}_${(last.trim()[0] || 'x').toLowerCase()}`,
    `its${username.trim().toLowerCase()}`,
  ]

  const blocked = !!photoError
  const btnClass = blocked ? 'pf-btn pf-btn--blocked' : photo ? 'pf-btn pf-btn--brand' : 'pf-btn'

  return (
    <AuthScreen overlay="strong">
      <form className="pf-card" onSubmit={submit} noValidate>
        <h1 className="pf-title">Complete your profile</h1>
        <p className="pf-sub">This is how fans will see you.</p>

        <div className="pf-avatar-wrap">
          {photo ? (
            <>
              <button type="button" className="pf-avatar pf-avatar--photo" onClick={pick} aria-label="Replace photo">
                <img src={photo} alt="Your profile photo" />
              </button>
              <button type="button" className="pf-replace" onClick={pick}>
                Replace Photo
              </button>
            </>
          ) : (
            <button
              type="button"
              className={`pf-avatar ${photoError ? 'pf-avatar--error' : ''}`}
              onClick={pick}
              aria-label="Upload profile photo"
            >
              <UserGlyph />
              <span className="pf-plus" aria-hidden="true">
                +
              </span>
            </button>
          )}
          <input ref={fileRef} type="file" accept="image/png,image/jpeg" hidden onChange={onFile} />
        </div>

        {photoError && (
          <p className="pf-upload-error" role="alert">
            <Warning size={16} color="#353241" />
            {photoError}
          </p>
        )}

        <div className="pf-row">
          <label className="pf-field">
            <span>First Name</span>
            <input value={first} placeholder="First name" onChange={(e) => setFirst(e.target.value)} autoComplete="given-name" />
          </label>
          <label className="pf-field">
            <span>Last Name</span>
            <input value={last} placeholder="Last name" onChange={(e) => setLast(e.target.value)} autoComplete="family-name" />
          </label>
        </div>

        <div className="pf-username">
          <label className="pf-field">
            <span>Username</span>
            <input
              className={usernameTaken ? 'is-invalid' : ''}
              value={username}
              placeholder="Choose a username"
              autoComplete="username"
              onChange={(e) => {
                setUsername(e.target.value.replace(/\s/g, '').toLowerCase())
                setUsernameTaken(false)
              }}
            />
          </label>
          {usernameTaken && (
            <div className="pf-taken">
              <p className="pf-taken__msg" role="alert">
                <Warning size={14} color="#353241" /> This username is already taken.
              </p>
              <div className="pf-try">
                <span>Try:</span>
                {suggestions.map((s) => (
                  <button
                    type="button"
                    key={s}
                    className="pf-chip"
                    onClick={() => {
                      setUsername(s)
                      setUsernameTaken(false)
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <p className="pf-url">creators.app/{slug}</p>

        <button type="submit" className={btnClass} disabled={!filled || blocked}>
          Continue
        </button>
      </form>

      {crop && (
        <CropModal
          src={'src' in crop ? crop.src : null}
          onCancel={() => setCrop(null)}
          onRetry={() => {
            setCrop(null)
            if (lastFile.current) readFile(lastFile.current)
            else pick()
          }}
          onSave={(dataUrl) => {
            setPhoto(dataUrl)
            setPhotoError('')
            setCrop(null)
          }}
        />
      )}
    </AuthScreen>
  )
}
