// ABOUTME: Home page that redirects to the main grid view
// ABOUTME: Entry point for the ESP Scheduling Application

import { redirect } from 'next/navigation';

export default function Home() {
  redirect('/grid');
}
