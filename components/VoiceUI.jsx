// File: app/page.tsx (Next.js 13+ with App Router)
'use client'

import { useState } from 'react'
import axios from 'axios'

export default function Home() {
  const [audioURL, setAudioURL] = useState(null)
  const [isRecording, setIsRecording] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [response, setResponse] = useState('')
  let mediaRecorder;
  let audioChunks = []

  async function startRecording() {
    setIsRecording(true)
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    mediaRecorder = new MediaRecorder(stream)

    mediaRecorder.ondataavailable = event => audioChunks.push(event.data)

    mediaRecorder.onstop = async () => {
      const audioBlob = new Blob(audioChunks, { type: 'audio/mp3' })
      const formData = new FormData()
      formData.append('file', audioBlob, 'audio.mp3')

      const trans = await axios.post('/api/transcribe', formData)
      setTranscript(trans.data.text)

      const result = await axios.post('/api/agent', { text: trans.data.text })
      setResponse(result.data.message)

      audioChunks = []
    }

    mediaRecorder.start()
    setTimeout(() => {
      mediaRecorder.stop()
      setIsRecording(false)
    }, 5000) // 5 seconds recording
  }

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-4">বাংলা ভয়েস অ্যাসিস্ট্যান্ট</h1>
      <button
        onClick={startRecording}
        disabled={isRecording}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        {isRecording ? 'রেকর্ডিং চলছে...' : 'রেকর্ড শুরু করুন'}
      </button>

      {transcript && (
        <div className="mt-4">
          <h2 className="font-semibold">আপনার কথা:</h2>
          <p>{transcript}</p>
        </div>
      )}

      {response && (
        <div className="mt-4">
          <h2 className="font-semibold">সহকারী:</h2>
          <p>{response}</p>
        </div>
      )}
    </main>
  )
}
