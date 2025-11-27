package com.pawbridge.repository;

import com.pawbridge.model.Application;
import com.pawbridge.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByUser(User user);

    List<Application> findByPetId(Long petId);

    void deleteByPetId(Long petId);

    List<Application> findByUserAndPet(User user, com.pawbridge.model.Pet pet);
}
