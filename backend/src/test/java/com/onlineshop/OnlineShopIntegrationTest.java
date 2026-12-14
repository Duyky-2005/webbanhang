package com.onlineshop;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:testdb;MODE=MySQL;DATABASE_TO_LOWER=TRUE;CASE_INSENSITIVE_IDENTIFIERS=TRUE;DB_CLOSE_DELAY=-1",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
class OnlineShopIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void shouldSeedCategoriesAnd36Products() throws Exception {
        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(8)));

        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(50))));
    }

    @Test
    void shouldSupportFullRegisterLoginLogoutProfileAndOrderFlow() throws Exception {
        // 1. Register a new user
        String registerPayload = """
                {
                  "fullName": "Tran Test",
                  "email": "trantest@onlineshop.vn",
                  "password": "password123",
                  "phone": "0912345678",
                  "address": "10 Le Loi, Q1"
                }
                """;
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.token").isNotEmpty());

        // 2. Login with that user
        String loginPayload = """
                {
                  "email": "trantest@onlineshop.vn",
                  "password": "password123"
                }
                """;
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.user.email").value("trantest@onlineshop.vn"))
                .andReturn();

        JsonNode loginJson = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = loginJson.path("data").path("token").asText();

        // 3. Access /me with token
        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.fullName").value("Tran Test"));

        // 4. Update profile
        String profilePayload = """
                {
                  "fullName": "Tran Updated",
                  "phone": "0987654321",
                  "address": "99 Nguyen Hue"
                }
                """;
        mockMvc.perform(put("/api/auth/profile")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(profilePayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.fullName").value("Tran Updated"));

        // 5. Create order with GIAM10 coupon
        String orderPayload = """
                {
                  "fullName": "Tran Updated",
                  "phone": "0987654321",
                  "email": "trantest@onlineshop.vn",
                  "address": "99 Nguyen Hue",
                  "city": "TP. Hồ Chí Minh",
                  "district": "Quận 1",
                  "paymentMethod": "cod",
                  "couponCode": "GIAM10",
                  "note": "Giao giờ hành chính",
                  "items": [
                    {
                      "productId": 1,
                      "productName": "iPhone 15 Pro Max 256GB",
                      "price": 28990000,
                      "quantity": 1
                    }
                  ]
                }
                """;
        MvcResult orderResult = mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(orderPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.couponCode").value("GIAM10"))
                .andExpect(jsonPath("$.data.discountAmount").value(500000.0))
                .andExpect(jsonPath("$.data.note").value("Giao giờ hành chính"))
                .andReturn();

        String orderId = objectMapper.readTree(orderResult.getResponse().getContentAsString())
                .path("data").path("id").asText();

        // 6. Regular user cannot view all orders
        mockMvc.perform(get("/api/orders")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        // 7. Cancel own pending order
        mockMvc.perform(post("/api/orders/" + orderId + "/cancel")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("cancelled"));

        // 8. Logout invalidates token
        mockMvc.perform(post("/api/auth/logout")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        // 9. Using blacklisted token on /me returns 401
        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldAllowAdminToViewOrders() throws Exception {
        String adminLogin = """
                {
                  "email": "admin@onlineshop.vn",
                  "password": "123456"
                }
                """;
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(adminLogin))
                .andExpect(status().isOk())
                .andReturn();

        String adminToken = objectMapper.readTree(res.getResponse().getContentAsString())
                .path("data").path("token").asText();

        mockMvc.perform(get("/api/orders")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        // Admin can list users
        mockMvc.perform(get("/api/users")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(2))));

        // Admin can create, update, and delete a category
        String catPayload = """
                {
                  "id": "accessories",
                  "name": "Phụ kiện công nghệ",
                  "icon": "🔌"
                }
                """;
        mockMvc.perform(post("/api/categories")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(catPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id").value("accessories"));

        mockMvc.perform(put("/api/categories/accessories")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Phụ kiện\",\"icon\":\"🎧\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Phụ kiện"));

        mockMvc.perform(delete("/api/categories/accessories")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    void shouldPersistProductReviewsForGuestUsers() throws Exception {
        String comment = "Review persisted to database";
        MvcResult createResult = mockMvc.perform(post("/api/products/1/reviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                java.util.Map.of("rating", 4, "comment", comment))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.author").value("Khách mua hàng"))
                .andExpect(jsonPath("$.data.rating").value(4))
                .andReturn();

        String reviewId = objectMapper.readTree(createResult.getResponse().getContentAsString())
                .path("data").path("id").asText();
        JsonNode reviews = objectMapper.readTree(mockMvc.perform(get("/api/products/1/reviews"))
                        .andExpect(status().isOk())
                        .andReturn().getResponse().getContentAsString())
                .path("data");

        boolean found = false;
        for (JsonNode review : reviews) {
            if (reviewId.equals(review.path("id").asText())) {
                assertEquals(1L, review.path("productId").asLong());
                assertEquals(comment, review.path("comment").asText());
                found = true;
                break;
            }
        }
        assertTrue(found, "Created review should be returned by the product reviews API");
    }

    @Test
    void shouldRejectInvalidProductReviewRating() throws Exception {
        mockMvc.perform(post("/api/products/1/reviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"rating\":6,\"comment\":\"Invalid rating\"}"))
                .andExpect(status().isBadRequest());
    }
}
