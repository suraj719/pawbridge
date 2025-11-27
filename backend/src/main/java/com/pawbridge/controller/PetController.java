package com.pawbridge.controller;

import com.pawbridge.model.Pet;
import com.pawbridge.service.PetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/pets")
public class PetController {

    @Autowired
    PetService petService;

    @GetMapping
    public List<Pet> getAllPets() {
        return petService.getAllPets();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Pet> getPetById(@PathVariable Long id) {
        return petService.getPetById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @Autowired
    com.pawbridge.service.CloudinaryService cloudinaryService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Pet addPet(@RequestParam("file") org.springframework.web.multipart.MultipartFile file,
            @RequestParam("name") String name,
            @RequestParam("age") Integer age,
            @RequestParam("breed") String breed,
            @RequestParam("description") String description,
            @RequestParam("category") String category,
            @RequestParam("contactPhone") String contactPhone,
            @RequestParam("contactEmail") String contactEmail) throws java.io.IOException {

        String imageUrl = cloudinaryService.uploadImage(file);

        Pet pet = new Pet();
        pet.setName(name);
        pet.setAge(age);
        pet.setBreed(breed);
        pet.setDescription(description);
        pet.setCategory(category);
        pet.setImageUrl(imageUrl);
        pet.setContactPhone(contactPhone);
        pet.setContactEmail(contactEmail);
        pet.setStatus(com.pawbridge.model.PetStatus.AVAILABLE);

        return petService.addPet(pet);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Pet updatePet(@PathVariable Long id, @RequestBody Pet pet) {
        return petService.updatePet(id, pet);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deletePet(@PathVariable Long id) {
        petService.deletePet(id);
        return ResponseEntity.ok("Pet deleted successfully");
    }
}
