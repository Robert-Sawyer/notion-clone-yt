'use client'

import NewDocumentButton from "@/components/NewDocumentButton";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import {MenuIcon} from "lucide-react";
import {useCollection} from "react-firebase-hooks/firestore";
import {useUser} from "@clerk/nextjs";
import {collectionGroup, query, where, DocumentData} from "@firebase/firestore";
import {db} from "@/firebase";
import {useEffect, useState} from "react";

interface RoomDocument extends DocumentData {
    createdAt: string;
    role: 'owner' | 'editor';
    roomId: string;
    userId: string;
}
function Sidebar() {
    const {user} = useUser();
    const [groupedData, setGroupedData] = useState<{
        owner: Array<RoomDocument>,
        editor: Array<RoomDocument>,
    }>({
        owner: [],
        editor: [],
    })

    const [data, loading, error] = useCollection(
        user &&
        query(
            collectionGroup(db, 'rooms'),
            where('userId', '==', user.emailAddresses[0].toString())
        )
    )

    useEffect(() => {
        if (!data) return

        const grouped = data.docs.reduce<{
            owner: Array<RoomDocument>;
            editor: Array<RoomDocument>;
        }>((acc, current) => {
            const roomData = current.data() as RoomDocument;

            if (roomData.role === 'owner') {
                acc.owner.push({
                    id: current.id,
                    ...roomData,
                })
            } else {
                acc.editor.push({
                    id: current.id,
                    ...roomData,
                })
            }

            return acc;
        }, {
            owner: [],
            editor: [],
        });

        setGroupedData(grouped);
    }, [data])

    const menuOptions = (
        <>
        <NewDocumentButton/>
        </>
    )

    return (
        <div className="p-2 md:p-5 bg-gray-200 relative">
            <div className="md:hidden">
                <Sheet>
                <SheetTrigger>
                    <MenuIcon
                        className='p-2 hover:opacity-30 rounded-lg'
                        size={40}
                    />
                </SheetTrigger>
                <SheetContent className="text-center" side='left'>
                    <SheetHeader>
                        <SheetTitle>Menu</SheetTitle>
                        <div>{menuOptions}</div>
                    </SheetHeader>
                </SheetContent>
            </Sheet>
            </div>

            <div className="hidden md:inline">
                {menuOptions}
            </div>
        </div>
    )
}

export default Sidebar
