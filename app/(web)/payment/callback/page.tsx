import PaymentCallbackClient from "./PaymentCallbackClient";

export const dynamic = "force-dynamic";

type PaymentCallbackPageProps = {
  searchParams: Promise<{
    status?: string | string[];
    tx_ref?: string | string[];
    transaction_id?: string | string[];
  }>;
};

function firstParam(value: string | string[] | undefined): string | null {
  if (typeof value === "string") return value.trim() || null;
  if (Array.isArray(value) && typeof value[0] === "string") {
    return value[0].trim() || null;
  }
  return null;
}

export default async function PaymentCallbackPage({
  searchParams,
}: PaymentCallbackPageProps) {
  const params = await searchParams;

  return (
    <PaymentCallbackClient
      statusParam={firstParam(params.status)}
      txRef={firstParam(params.tx_ref)}
      transactionId={firstParam(params.transaction_id)}
    />
  );
}
