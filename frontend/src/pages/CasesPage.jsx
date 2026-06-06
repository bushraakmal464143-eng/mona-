import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { casesApi } from "../api/client";
import { images } from "../assets/images";
import CaseCard from "../components/CaseCard";
import PageBanner from "../components/PageBanner";
import { useAuth } from "../context/useAuth";

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    "Unable to load orthopedic cases right now."
  );
}

export default function CasesPage() {
  const { user } = useAuth();
  const [cases, setCases] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchCases = async () => {
      try {
        const response = await casesApi.getAll();

        if (!isMounted) {
          return;
        }

        setCases(response.data);
        setError("");
      } catch (requestError) {
        if (isMounted) {
          setError(getErrorMessage(requestError));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchCases();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleDelete = async (caseId) => {
    const confirmed = window.confirm(
      "Delete this orthopedic case submission permanently?",
    );

    if (!confirmed) {
      return;
    }

    try {
      await casesApi.remove(caseId);
      setCases((current) => current.filter((item) => item.id !== caseId));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  return (
    <>
      <PageBanner
        image={images.imaging}
        size="compact"
        subtitle="Review all submitted cases in one place. You can edit or delete only the cases you created."
        tag="Patient Dashboard"
        title="Your orthopedic cases"
      >
        <Link className="primary-button" to="/cases/new">
          New case
        </Link>
      </PageBanner>

      <section className="page cases-page">
        {error && <p className="form-error">{error}</p>}

        {isLoading ? (
          <div className="empty-state">Loading orthopedic cases...</div>
        ) : cases.length === 0 ? (
          <div className="empty-state">
            <p>No cases have been submitted yet.</p>
            <Link className="primary-button" to="/cases/new">
              Submit the first case
            </Link>
          </div>
        ) : (
          <div className="cards-grid">
            {cases.map((caseItem) => (
              <CaseCard
                key={caseItem.id}
                canModify={caseItem.createdByUserId === user?.id}
                caseItem={caseItem}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
