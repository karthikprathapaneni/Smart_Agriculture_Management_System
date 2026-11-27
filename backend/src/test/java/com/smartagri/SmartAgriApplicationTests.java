package com.smartagri;

import com.smartagri.entity.Crop;
import com.smartagri.entity.User;
import com.smartagri.enums.UserRole;
import com.smartagri.repository.CropRepository;
import com.smartagri.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class SmartAgriApplicationTests {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CropRepository cropRepository;

    @Test
    void contextLoads() {
        assertNotNull(userRepository);
        assertNotNull(cropRepository);
    }

    @Test
    void testSeedDataLoaded() {
        assertTrue(userRepository.count() > 0, "Users should be seeded");
        assertTrue(cropRepository.count() > 0, "Crops should be seeded");
        
        assertTrue(userRepository.existsByEmail("farmer@smartagri.com"));
        assertTrue(userRepository.existsByEmail("admin@smartagri.com"));
        assertTrue(userRepository.existsByEmail("worker@smartagri.com"));
    }
}
