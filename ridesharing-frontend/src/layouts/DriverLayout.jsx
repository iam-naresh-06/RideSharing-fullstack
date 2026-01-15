import Navbar from "../components/Navbar";
export default function DriverLayout({ children }) {
    return (
        <>
            <Navbar />
            <main className="pt-14">
                {children}
            </main>
        </>
    );
}