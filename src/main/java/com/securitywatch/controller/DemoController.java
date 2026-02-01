package com.securitywatch.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DemoController {

  @PostMapping("/login")
  public String login() {
    return "Login Successful (Simulated)";
  }

  @GetMapping("/products")
  public String products() {
    return "List of Products (Simulated)";
  }

  @PostMapping("/search")
  public String search() {
    return "Search Results (Simulated)";
  }
}
