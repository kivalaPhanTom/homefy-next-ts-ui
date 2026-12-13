import { Suspense } from 'react'
import Loading from '../../loading'
import ManageBookings from './ManageBookings'

interface PageProps {
    searchParams?: Promise<Record<string, string | number | undefined>>
}

const Page = async (props: PageProps) => {
    await props.searchParams
    return (
        <Suspense fallback={<Loading />}>
            <ManageBookings />
        </Suspense>
    );
};

export default Page;
