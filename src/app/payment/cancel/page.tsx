import type { Metadata } from "next";
import { PaymentStatusView } from "@/components/payment/PaymentStatusView";

export const metadata: Metadata = {
  title: "Payment Cancelled",
};

export default function PaymentCancelPage() {
  return <PaymentStatusView status="cancel" />;
}
