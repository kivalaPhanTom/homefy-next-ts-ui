import { Suspense } from 'react'
import type { Metadata } from 'next'
import Loading from '../../../loading'
import EditListingForm from './EditListingForm'

export const metadata: Metadata = {
    title: 'Cập nhật phòng',
}

async function Page(props: { params: Promise<{ id: string }> }) {
    const { params } = props
    const resolvedParams = await params
    return (
        <Suspense fallback={<Loading />}>
            <EditListingForm roomId={resolvedParams?.id} />
        </Suspense>
    );
};

export default Page;
