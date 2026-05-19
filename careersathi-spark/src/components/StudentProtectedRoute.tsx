import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useStudentAuth } from "@/contexts/StudentAuthContext";

interface StudentProtectedRouteProps {
    children: React.ReactNode;
}

const StudentProtectedRoute = ({ children }: StudentProtectedRouteProps) => {
    const { user, loading } = useStudentAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!user) {
        // Redirect to login page with return url
        return <Navigate to="/student/login" state={{ from: location }} replace />;
    }

    return <>{children}</>;
};

export default StudentProtectedRoute;
