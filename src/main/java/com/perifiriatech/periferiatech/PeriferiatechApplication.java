package com.perifiriatech.periferiatech;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class PeriferiatechApplication {

	public static void main(String[] args) {
		SpringApplication.run(PeriferiatechApplication.class, args);
	}

}
