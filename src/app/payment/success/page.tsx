import type { Metadata } from "next";
import { PaymentStatusView } from "@/components/payment/PaymentStatusView";

export const metadata: Metadata = {
  title: "Payment Successful",
};

export default function PaymentSuccessPage() {
  return <PaymentStatusView status="success" />;
}
