import MyScheduleCalendar from "@/app/dashboard/schedule/ui";

export default function EmployeeSchedulePage() {
  return (
    <MyScheduleCalendar
      baseHref="/dashboard/employees/schedule"
      title="My Work Schedule"
    />
  );
}
