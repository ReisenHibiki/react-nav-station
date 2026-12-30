import WalletPanel from "@/components/wallet/WalletPanel";
import TransferPanel from "@/components/wallet/TransferPanel";
import TransactionHistory from "@/components/wallet/TransactionHistory";
import ComingSoonPage from "@/components/ComingSoon";

export default function WalletPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6 md:p-8">
      <WalletPanel />
      <TransferPanel />
      <TransactionHistory />
      <ComingSoonPage />
    </main>
  );
}
