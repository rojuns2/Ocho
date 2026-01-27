import DayView from "./ui";

export default function Page({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  return <DayView date={(await params).date} />;
}
