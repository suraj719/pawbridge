import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { Phone, Mail, ArrowLeft } from 'lucide-react';

import { useAuth } from '../context/AuthContext';

const PetDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applicationStatus, setApplicationStatus] = useState(null);

  useEffect(() => {
    const fetchPet = async () => {
      try {
        const response = await api.get(`/pets/${id}`);
        setPet(response.data);
      } catch (error) {
        console.error("Error fetching pet details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPet();
  }, [id]);

  useEffect(() => {
    if (user && id) {
      const fetchStatus = async () => {
        try {
          const response = await api.get(`/applications/status?userId=${user.id}&petId=${id}`);
          setApplicationStatus(response.data.status);
        } catch (error) {
          console.error("Error fetching application status:", error);
        }
      };
      fetchStatus();
    }
  }, [user, id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!pet) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 text-lg">Pet not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/pets" className="inline-flex items-center text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="h-5 w-5 mr-2" />
        Back to Pets
      </Link>

      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="md:flex">
          <div className="md:flex-shrink-0 md:w-1/2">
            <img
              className="h-96 w-full object-cover md:h-full"
              src={pet.imageUrl || "https://via.placeholder.com/600x400?text=No+Image"}
              alt={pet.name}
            />
          </div>
          <div className="p-8 md:w-1/2">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{pet.name}</h1>
                <p className="text-lg text-gray-500 mt-1">{pet.breed}</p>
              </div>
              <span className={`px-3 py-1 text-sm font-semibold rounded-full ${pet.status === 'AVAILABLE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                {pet.status}
              </span>
            </div>

            <div className="mt-6">
              <h2 className="text-xl font-semibold text-gray-900">About {pet.name}</h2>
              <div className="mt-2 text-gray-600 space-y-2">
                <p><span className="font-medium">Age:</span> {pet.age} years old</p>
                <p><span className="font-medium">Category:</span> {pet.category}</p>
                <p className="mt-4">{pet.description}</p>
              </div>
            </div>

            <div className="mt-8 border-t border-gray-200 pt-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Contact Information</h2>
              <div className="space-y-3">
                <div className="flex items-center text-gray-600">
                  <Phone className="h-5 w-5 mr-3 text-primary" />
                  <span>{pet.contactPhone || 'No phone provided'}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Mail className="h-5 w-5 mr-3 text-primary" />
                  <span>{pet.contactEmail || 'No email provided'}</span>
                </div>
              </div>
            </div>

            <div className="mt-8">
              {pet.status === 'AVAILABLE' ? (
                applicationStatus === 'PENDING' ? (
                  <button
                    disabled
                    className="block w-full text-center bg-yellow-100 text-yellow-800 px-6 py-3 rounded-md text-lg font-medium cursor-not-allowed border border-yellow-200"
                  >
                    Request Pending
                  </button>
                ) : applicationStatus === 'APPROVED' ? (
                  <button
                    disabled
                    className="block w-full text-center bg-green-100 text-green-800 px-6 py-3 rounded-md text-lg font-medium cursor-not-allowed border border-green-200"
                  >
                    Request Accepted
                  </button>
                ) : (
                  <Link
                    to={`/adopt/${pet.id}`}
                    className="block w-full text-center bg-primary text-white px-6 py-3 rounded-md text-lg font-medium hover:bg-indigo-700 transition-colors shadow-md"
                  >
                    Adopt {pet.name}
                  </Link>
                )
              ) : (
                <button
                  disabled
                  className="block w-full text-center bg-gray-300 text-gray-500 px-6 py-3 rounded-md text-lg font-medium cursor-not-allowed"
                >
                  Not Available for Adoption
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PetDetails;
