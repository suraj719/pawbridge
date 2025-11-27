import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Trash2, Edit, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('pets');
  const [pets, setPets] = useState([]);
  const [applications, setApplications] = useState([]);
  const [showAddPetModal, setShowAddPetModal] = useState(false);

  // Form State
  const [newPet, setNewPet] = useState({
    name: '',
    age: '',
    breed: '',
    description: '',
    category: 'Dog',
    imageUrl: '',
    contactPhone: '',
    contactEmail: '',
    status: 'AVAILABLE'
  });
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchPets();
    fetchApplications();
  }, []);

  const fetchPets = async () => {
    try {
      const response = await api.get('/pets');
      setPets(response.data);
    } catch (error) {
      console.error("Error fetching pets:", error);
    }
  };

  const fetchApplications = async () => {
    try {
      const response = await api.get('/applications');
      setApplications(response.data);
    } catch (error) {
      console.error("Error fetching applications:", error);
    }
  };

  const handleImageUpload = async () => {
    if (!imageFile) return null;

    const formData = new FormData();
    formData.append('file', imageFile);
    formData.append('upload_preset', 'pawbridge_unsigned'); // Replace with actual preset
    // formData.append('cloud_name', 'your_cloud_name'); // Replace with actual cloud name

    try {
      setUploading(true);
      // Ideally retrieve cloud name from env or config
      const cloudName = 'ds8g6aedr'; // Placeholder
      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Upload failed');
      }

      setUploading(false);
      return data.secure_url;
    } catch (error) {
      console.error("Upload error:", error);
      setUploading(false);
      toast.error(`Image upload failed: ${error.message}. Using placeholder.`);
      return "https://via.placeholder.com/400x300?text=Uploaded+Image";
    }
  };

  const handleAddPet = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('name', newPet.name);
    formData.append('age', newPet.age);
    formData.append('breed', newPet.breed);
    formData.append('description', newPet.description);
    formData.append('category', newPet.category);
    formData.append('contactPhone', newPet.contactPhone);
    formData.append('contactEmail', newPet.contactEmail);

    if (imageFile) {
      formData.append('file', imageFile);
    } else {
      toast.error("Please select an image");
      return;
    }

    try {
      setUploading(true);
      await api.post('/pets', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      toast.success('Pet added successfully');
      setShowAddPetModal(false);
      fetchPets();
      setNewPet({
        name: '', age: '', breed: '', description: '', category: 'Dog',
        imageUrl: '', contactPhone: '', contactEmail: '', status: 'AVAILABLE'
      });
      setImageFile(null);
    } catch (error) {
      console.error("Add pet error:", error);
      toast.error('Failed to add pet');
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePet = async (id) => {
    if (window.confirm('Are you sure you want to delete this pet?')) {
      try {
        await api.delete(`/pets/${id}`);
        toast.success('Pet deleted');
        fetchPets();
      } catch (error) {
        toast.error('Failed to delete pet');
      }
    }
  };

  const handleApplicationStatus = async (id, status) => {
    try {
      await api.put(`/applications/${id}/status`, { status });
      toast.success(`Application ${status.toLowerCase()}`);
      fetchApplications();
      fetchPets(); // Pet status might change
    } catch (error) {
      toast.error('Failed to update application');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <button
          onClick={() => setShowAddPetModal(true)}
          className="flex items-center px-4 py-2 bg-primary text-white rounded-md hover:bg-indigo-700"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add New Pet
        </button>
      </div>

      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('pets')}
            className={`${activeTab === 'pets'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            Manage Pets
          </button>
          <button
            onClick={() => setActiveTab('applications')}
            className={`${activeTab === 'applications'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            Manage Applications
          </button>
        </nav>
      </div>

      {activeTab === 'pets' ? (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {pets.map((pet) => (
              <li key={pet.id} className="px-6 py-4 flex items-center justify-between">
                <div className="flex items-center">
                  <img
                    className="h-10 w-10 rounded-full object-cover"
                    src={pet.imageUrl || "https://via.placeholder.com/40"}
                    alt=""
                  />
                  <div className="ml-4">
                    <div className="text-sm font-medium text-gray-900">{pet.name}</div>
                    <div className="text-sm text-gray-500">{pet.breed}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${pet.status === 'AVAILABLE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                    {pet.status}
                  </span>
                  <button onClick={() => handleDeletePet(pet.id)} className="text-red-600 hover:text-red-900">
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {applications.map((app) => (
              <li key={app.id} className="px-6 py-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-medium text-primary">
                    {app.user.name} wants to adopt {app.pet.name}
                  </div>
                  <div className="text-sm text-gray-500">Status: {app.status}</div>
                </div>
                <p className="text-sm text-gray-600 mb-2">{app.description}</p>
                <p className="text-xs text-gray-500 mb-4">Address: {app.address}</p>

                {app.status === 'PENDING' && (
                  <div className="flex space-x-3">
                    <button
                      onClick={() => handleApplicationStatus(app.id, 'APPROVED')}
                      className="flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-md hover:bg-green-200"
                    >
                      <Check className="h-4 w-4 mr-1" /> Approve
                    </button>
                    <button
                      onClick={() => handleApplicationStatus(app.id, 'REJECTED')}
                      className="flex items-center px-3 py-1 bg-red-100 text-red-800 rounded-md hover:bg-red-200"
                    >
                      <X className="h-4 w-4 mr-1" /> Reject
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Add Pet Modal */}
      {showAddPetModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50 backdrop-blur-sm transition-all">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8 max-h-[90vh] overflow-y-auto transform transition-all scale-100">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Add New Pet</h2>
              <button
                onClick={() => setShowAddPetModal(false)}
                className="text-gray-400 hover:text-gray-500 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleAddPet} className="space-y-6">
              <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                <div className="sm:col-span-4">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Pet Name
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="name"
                      id="name"
                      required
                      className="shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3"
                      placeholder="e.g. Max"
                      value={newPet.name}
                      onChange={e => setNewPet({ ...newPet, name: e.target.value })}
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                    Category
                  </label>
                  <div className="mt-1">
                    <select
                      id="category"
                      name="category"
                      className="shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3"
                      value={newPet.category}
                      onChange={e => setNewPet({ ...newPet, category: e.target.value })}
                    >
                      <option value="Dog">Dog</option>
                      <option value="Cat">Cat</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <label htmlFor="breed" className="block text-sm font-medium text-gray-700">
                    Breed
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="breed"
                      id="breed"
                      className="shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3"
                      placeholder="e.g. Golden Retriever"
                      value={newPet.breed}
                      onChange={e => setNewPet({ ...newPet, breed: e.target.value })}
                    />
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <label htmlFor="age" className="block text-sm font-medium text-gray-700">
                    Age (years)
                  </label>
                  <div className="mt-1">
                    <input
                      type="number"
                      name="age"
                      id="age"
                      className="shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3"
                      placeholder="e.g. 2"
                      value={newPet.age}
                      onChange={e => setNewPet({ ...newPet, age: e.target.value })}
                    />
                  </div>
                </div>

                <div className="sm:col-span-6">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <div className="mt-1">
                    <textarea
                      id="description"
                      name="description"
                      rows={3}
                      className="shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border border-gray-300 rounded-md py-2 px-3"
                      placeholder="Tell us about the pet's personality..."
                      value={newPet.description}
                      onChange={e => setNewPet({ ...newPet, description: e.target.value })}
                    />
                  </div>
                </div>

                <div className="sm:col-span-6">
                  <label className="block text-sm font-medium text-gray-700">Pet Image</label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-primary transition-colors cursor-pointer relative">
                    <div className="space-y-1 text-center">
                      <svg
                        className="mx-auto h-12 w-12 text-gray-400"
                        stroke="currentColor"
                        fill="none"
                        viewBox="0 0 48 48"
                        aria-hidden="true"
                      >
                        <path
                          d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <div className="flex text-sm text-gray-600">
                        <label
                          htmlFor="file-upload"
                          className="relative cursor-pointer bg-white rounded-md font-medium text-primary hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary"
                        >
                          <span>Upload a file</span>
                          <input
                            id="file-upload"
                            name="file-upload"
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={e => setImageFile(e.target.files[0])}
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                      {imageFile && (
                        <p className="text-sm text-green-600 font-medium mt-2">
                          Selected: {imageFile.name}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <label htmlFor="contactPhone" className="block text-sm font-medium text-gray-700">
                    Contact Phone
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="contactPhone"
                      id="contactPhone"
                      className="shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3"
                      placeholder="(555) 123-4567"
                      value={newPet.contactPhone}
                      onChange={e => setNewPet({ ...newPet, contactPhone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <label htmlFor="contactEmail" className="block text-sm font-medium text-gray-700">
                    Contact Email
                  </label>
                  <div className="mt-1">
                    <input
                      type="email"
                      name="contactEmail"
                      id="contactEmail"
                      className="shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3"
                      placeholder="shelter@example.com"
                      value={newPet.contactEmail}
                      onChange={e => setNewPet({ ...newPet, contactEmail: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowAddPetModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
                >
                  {uploading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Uploading...
                    </>
                  ) : (
                    'Add Pet'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
