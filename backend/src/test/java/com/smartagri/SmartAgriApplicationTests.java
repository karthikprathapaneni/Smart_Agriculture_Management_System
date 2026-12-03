package com.smartagri;

import com.smartagri.repository.CropRepository;
import com.smartagri.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class SmartAgriApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CropRepository cropRepository;

    @Test
    void contextLoadsAndSeedDataPresent() {
        assertNotNull(userRepository);
        assertNotNull(cropRepository);
        assertTrue(userRepository.existsByEmail("farmer@smartagri.com"));
        assertTrue(userRepository.existsByEmail("admin@smartagri.com"));
        assertTrue(userRepository.existsByEmail("worker@smartagri.com"));
        assertTrue(cropRepository.count() >= 6);
    }

    @Test
    void unauthenticatedRequestsAreRejected() throws Exception {
        mockMvc.perform(get("/api/v1/farms"))
                .andExpect(status().isForbidden());
    }

    @Test
    void loginWithValidCredentialsReturnsJwtToken() throws Exception {
        String body = "{\"email\":\"farmer@smartagri.com\",\"password\":\"Farmer@123\"}";
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andExpect(jsonPath("$.data.role").value("FARMER"));
    }

    @Test
    void publicAdminRegistrationIsBlocked() throws Exception {
        String body = "{\"fullName\":\"Evil Admin\",\"email\":\"evil@test.com\",\"password\":\"Password@123\",\"role\":\"ADMIN\"}";
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(username = "farmer@smartagri.com", roles = {"FARMER"})
    void farmerCannotAccessAdminUsersEndpoint() throws Exception {
        mockMvc.perform(get("/api/v1/admin/users"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "worker@smartagri.com", roles = {"FARM_WORKER"})
    void workerCannotCreateFarmButCanViewMyTasks() throws Exception {
        mockMvc.perform(post("/api/v1/farms")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Test Farm\",\"totalAreaHectares\":10.0}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/activities/tasks/my-tasks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @WithMockUser(username = "admin@smartagri.com", roles = {"ADMIN"})
    void adminCanViewUsersAndDashboardMetrics() throws Exception {
        mockMvc.perform(get("/api/v1/admin/users"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        mockMvc.perform(get("/api/v1/dashboard/metrics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalFarms").isNumber());
    }
}
