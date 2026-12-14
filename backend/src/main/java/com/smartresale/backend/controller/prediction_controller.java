/*package com.smartresale.backend.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class prediction_controller {

    private final RestClient restClient =
            RestClient.create("http://localhost:8001");

    @PostMapping("/predict")
    public Map<String, Object> predict(
            @RequestBody Map<String, Object> laptop) {

        return restClient.post()
                .uri("/predict")
                .body(laptop)
                .retrieve()
                .body(Map.class);
    }
}*/
package com.smartresale.backend.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class prediction_controller {

    private final RestClient restClient =
            RestClient.create("http://localhost:8001");

    @PostMapping("/predict")
    public Map<String, Object> predict(
            @RequestBody Map<String, Object> laptop) {

        return restClient.post()
                .uri("/predict")
                .body(laptop)
                .retrieve()
                .body(Map.class);
    }
}