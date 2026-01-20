import AdminRidesTable from "./AdminRidesTable";
import "./css/AdminRides.css";

export default function AdminRides() {
    return (
        <div className="admin-rides text-nowrap">
            <h2>Admin – Rides</h2>
            <AdminRidesTable />
        </div>
    );
}