import { Link } from 'react-router-dom';
import { MapPin, Heart, Info } from 'lucide-react';

const PetCard = ({ pet }) => {
  return (
    <div className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 flex flex-col h-full">
      <div className="relative h-64 overflow-hidden">
        <img
          src={pet.imageUrl || "https://via.placeholder.com/400x300?text=No+Image"}
          alt={pet.name}
          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

        <div className="absolute top-4 right-4">
          <span className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-gray-800 uppercase tracking-wide shadow-sm">
            {pet.category}
          </span>
        </div>

        <div className="absolute bottom-4 left-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-2 group-hover:translate-y-0">
          <p className="font-medium flex items-center">
            <Info className="w-4 h-4 mr-1" />
            {pet.status}
          </p>
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary transition-colors">
              {pet.name}
            </h3>
            <p className="text-sm text-gray-500 font-medium">{pet.breed}</p>
          </div>
          <div className="bg-indigo-50 text-primary px-2.5 py-0.5 rounded-md text-sm font-semibold">
            {pet.age} yrs
          </div>
        </div>

        <p className="text-gray-600 text-sm line-clamp-2 mb-4 flex-1">
          {pet.description || "A lovely pet looking for a home."}
        </p>

        <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${pet.status === 'AVAILABLE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
            {pet.status === 'AVAILABLE' ? 'Available' : 'Adopted'}
          </span>

          <Link
            to={`/pets/${pet.id}`}
            className="inline-flex items-center text-sm font-semibold text-primary hover:text-indigo-700 transition-colors"
          >
            Meet {pet.name}
            <svg className="ml-1 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PetCard;
