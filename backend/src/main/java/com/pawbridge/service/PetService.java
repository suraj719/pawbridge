package com.pawbridge.service;

import com.pawbridge.model.Pet;
import com.pawbridge.model.PetStatus;
import com.pawbridge.repository.PetRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PetService {

    @Autowired
    private PetRepository petRepository;

    @Autowired
    private com.pawbridge.repository.ApplicationRepository applicationRepository;

    public List<Pet> getAllPets() {
        return petRepository.findAll();
    }

    public List<Pet> getAvailablePets() {
        return petRepository.findByStatus(PetStatus.AVAILABLE);
    }

    public Optional<Pet> getPetById(Long id) {
        return petRepository.findById(id);
    }

    public Pet addPet(Pet pet) {
        return petRepository.save(pet);
    }

    public Pet updatePet(Long id, Pet petDetails) {
        Pet pet = petRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pet not found with id: " + id));

        pet.setName(petDetails.getName());
        pet.setAge(petDetails.getAge());
        pet.setBreed(petDetails.getBreed());
        pet.setDescription(petDetails.getDescription());
        pet.setCategory(petDetails.getCategory());
        pet.setImageUrl(petDetails.getImageUrl());
        pet.setContactPhone(petDetails.getContactPhone());
        pet.setContactEmail(petDetails.getContactEmail());
        pet.setStatus(petDetails.getStatus());

        return petRepository.save(pet);
    }

    @org.springframework.transaction.annotation.Transactional
    public void deletePet(Long id) {
        applicationRepository.deleteByPetId(id);
        petRepository.deleteById(id);
    }
}
