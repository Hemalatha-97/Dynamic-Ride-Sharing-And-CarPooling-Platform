package com.rideshare.app.controller;

import com.rideshare.app.dto.ChatRequest;
import com.rideshare.app.dto.ChatResponse;
import com.rideshare.app.service.OpenAIService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/chat")
public class OpenAIController {

    @Autowired
    private OpenAIService openAIService;

    @PostMapping
    public ChatResponse chat(@RequestBody ChatRequest request) {
        return openAIService.chat(request.getPrompt());
    }
}
