export interface FaqItem {
  id: string
  question: string
  answer: string
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-book',
    question: 'How do I book a class?',
    answer:
      'You need a member account to book. Log in with a member demo account, open any class from the Classes page, and press the "Book" button on the class detail page. The spot is reserved immediately in the in-memory state.',
  },
  {
    id: 'faq-cancel',
    question: 'How do I cancel a booking?',
    answer:
      'Go to My Bookings, find the class you want to cancel, and press "Cancel". A confirmation dialog will appear — confirm to release your spot. The class capacity counter updates straight away.',
  },
  {
    id: 'faq-full',
    question: 'What happens when a class is full?',
    answer:
      'The "Book" button is disabled and the class card shows a "Full" badge. You cannot join a full class in this demo; there is no waiting-list feature.',
  },
  {
    id: 'faq-refresh',
    question: 'Why does my data disappear when I refresh the page?',
    answer:
      'FitSlot is a front-end demo. Class and booking data is loaded from static JSON files and kept in memory while the app runs. There is no back-end database, so any bookings you make or classes an admin creates are lost on a full page refresh.',
  },
  {
    id: 'faq-accounts',
    question: 'What are the demo accounts and are they real?',
    answer:
      'The accounts are entirely fictional and exist only for demonstration purposes. There are two member accounts (alex@demo.com / demo123 and jamie@demo.com / demo123) and one admin account (admin@demo.com / admin123). No real personal data is involved.',
  },
  {
    id: 'faq-session',
    question: 'How long does my session last, and what happens when it expires?',
    answer:
      'By default a session lasts 30 minutes. One minute before expiry you will see a warning toast. When the time is up you are logged out automatically and redirected to the login page. You can shorten the lifetime for testing by setting VITE_TOKEN_TTL_SECONDS in a local .env file.',
  },
  {
    id: 'faq-payments',
    question: 'Are the membership plans and payments real?',
    answer:
      'No. The Offers page shows fictional prices for demonstration purposes only. Pressing "Choose plan" shows a toast message confirming no payment was taken. No payment provider is connected.',
  },
  {
    id: 'faq-data-safety',
    question: 'Is my data safe?',
    answer:
      'Nothing you do in FitSlot is sent to a server — there is no back-end. Your session token is stored in the browser\'s localStorage for this demo. In a production app you would use secure, HTTP-only cookies and a server-side session store instead. Because this is a coursework demo, treat all credentials as public.',
  },
]
