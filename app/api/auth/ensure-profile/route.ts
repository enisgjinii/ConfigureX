import { NextRequest, NextResponse } from 'next/server';
import { getFirestoreAdmin } from '@/lib/firestore-admin';

export async function POST(request: NextRequest) {
  try {
    const { userId, email, displayName, subscriptionPlan } = await request.json();

    if (!userId || !email) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const db = await getFirestoreAdmin();

    // Create or update user profile
    await db.collection('users').doc(userId).set({
      email,
      name: displayName || email.split('@')[0],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }, { merge: true });

    // Check if client record already exists
    const clientsSnapshot = await db.collection('clients')
      .where('userId', '==', userId)
      .limit(1)
      .get();

    if (clientsSnapshot.empty && subscriptionPlan) {
      // Create client record only if a plan is provided
      const clientRef = db.collection('clients').doc();
      await clientRef.set({
        userId,
        name: displayName || email.split('@')[0],
        email,
        subscriptionPlan,
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        projects: [],
        apiKeys: []
      });

      return NextResponse.json({
        success: true,
        created: true,
        clientId: clientRef.id
      });
    }

    return NextResponse.json({
      success: true,
      created: false,
      clientId: clientsSnapshot.docs[0]?.id || null,
      needsPlan: clientsSnapshot.empty && !subscriptionPlan
    });

  } catch (error) {
    console.error('Error ensuring profile:', error);
    return NextResponse.json({ error: 'Failed to ensure profile' }, { status: 500 });
  }
}
