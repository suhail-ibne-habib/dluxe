import { NextResponse } from 'next/server';
import { getFromServer } from '@/lib/client';

export async function GET() {
  try {
    const cars = await getFromServer('/rental-cars');
    return NextResponse.json(Array.isArray(cars) ? cars : []);
  } catch (error) {
    console.error('Error fetching rental cars:', error);
    return NextResponse.json({ message: 'Could not load rental cars' }, { status: 500 });
  }
}
