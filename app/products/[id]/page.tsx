import { redirect } from 'next/navigation';

type Params = {
  params: { id: string };
};

export default function ProductRedirectPage({ params }: Params) {
  redirect(`/produits/${params.id}`);
}
