import type { Metadata } from "next";
import { CustomerDesk } from "./desk";
import "./customer.css";

export const metadata: Metadata = {
  title: "고객 마스터 및 CRM · JL ERP System",
};

/** 고객 마스터 화면. */
export default function CustomerPage() {
  return <CustomerDesk />;
}
