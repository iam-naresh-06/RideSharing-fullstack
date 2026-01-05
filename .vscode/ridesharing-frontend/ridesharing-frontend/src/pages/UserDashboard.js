import RequestRide from "./RequestRide";

function UserDashboard({ userId }) {
  return (
    <div>
      <h2>User Dashboard</h2>
      <RequestRide userId={userId} />
    </div>
  );
}

export default UserDashboard;
