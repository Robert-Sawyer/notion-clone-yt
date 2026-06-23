'use server'

import {auth} from "@clerk/nextjs/server";
import {adminDb} from "@/firebase-admin";

export async function createNewDocument() {
    const {sessionClaims} = await auth();

    const docCollectionRef = adminDb.collection("documents");

    const docRef = await docCollectionRef.add({
        title: "New Document",
    });

    await adminDb
        .collection('users')
        // TODO fix that sessionClaims type issue
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-expect-error
        .doc(sessionClaims?.email)
        .collection('rooms')
        .doc(docRef.id)
        .set({
        userId: sessionClaims?.email,
        role: 'owner',
        createdAt: new Date(),
        roomId: docRef.id,
    });

    return {docId: docRef.id};
}
