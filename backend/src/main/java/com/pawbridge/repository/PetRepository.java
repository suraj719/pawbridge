package com.pawbridge.repository;

import com.pawbridge.model.Pet;
import com.pawbridge.model.PetStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PetRepository extends JpaRepository<Pet, Long> {
    List<Pet> findByStatus(PetStatus status);
}
