'use client'

import React, { useRef, useState } from 'react'

export interface NewsletterFormProps {
  title?: string
  apiUrl?: string
}

export default function NewsletterForm({
  title = 'Subscribe to the newsletter',
  apiUrl = '/api/newsletter',
}: NewsletterFormProps) {
  const inputEl = useRef<HTMLInputElement>(null)
  const [error, setError] = useState(false)
  const [message, setMessage] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const subscribe = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const email = inputEl.current?.value
    if (!email) {
      setError(true)
      setMessage('Please enter a valid email address.')
      return
    }

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    })

    const data = await response.json()
    if (data.error) {
      setError(true)
      setMessage('Your e-mail address is invalid or you are already subscribed!')
      return
    }

    if (inputEl.current) {
      inputEl.current.value = ''
    }
    setError(false)
    setMessage("You're successfully subscribed! Thank you! 🎉")
    setSubscribed(true)
  }

  return (
    <div>
      <div className="pb-1 text-lg font-semibold text-gray-800 dark:text-gray-100">{title}</div>
      <form className="flex flex-col sm:flex-row" onSubmit={subscribe}>
        <div>
          <label htmlFor="email-input">
            <span className="sr-only">Email address</span>
            <input
              id="email-input"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={subscribed}
              ref={inputEl}
              placeholder={subscribed ? "You're subscribed! 🎉" : 'Enter your email'}
              className="focus:outline-secondary-800 dark:focus:outline-primary-500 w-72 rounded-md border border-gray-300 px-4 py-2 text-gray-900 focus:border-transparent focus:outline-2 focus:outline-offset-2 disabled:opacity-60 dark:border-gray-600 dark:bg-black dark:text-gray-100"
            />
          </label>
        </div>
        <div className="mt-2 flex w-full rounded-md shadow-sm sm:mt-0 sm:ml-3">
          <button
            type="submit"
            disabled={subscribed}
            className={`hover:bg-secondary-700 focus-visible:outline-secondary-800 dark:bg-primary-500 dark:focus-visible:outline-primary-500 w-full rounded-md bg-gray-900 px-4 py-2 font-medium text-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 sm:py-0 dark:text-gray-900 dark:hover:bg-white ${
              subscribed ? 'cursor-default opacity-80' : 'dark:hover:bg-primary-400'
            }`}
          >
            {subscribed ? 'Thank you!' : 'Sign up'}
          </button>
        </div>
      </form>
      <div role="status" aria-live="polite" className="w-72 pt-2 text-sm sm:w-96">
        {error && <p className="text-red-700 dark:text-red-400">{message}</p>}
        {!error && subscribed && <p className="text-gray-700 dark:text-gray-300">{message}</p>}
      </div>
    </div>
  )
}
