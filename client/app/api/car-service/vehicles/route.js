import { NextResponse } from 'next/server';
import { getFromServer } from '@/lib/client';

export async function GET() {
  try {
    const vehicles = await getFromServer('/car-service/vehicles');
    return NextResponse.json(Array.isArray(vehicles) ? vehicles : []);
  } catch (error) {
    console.error('Error fetching car service vehicles:', error);
    return NextResponse.json({ message: 'Could not load vehicles' }, { status: 500 });
  }
}
