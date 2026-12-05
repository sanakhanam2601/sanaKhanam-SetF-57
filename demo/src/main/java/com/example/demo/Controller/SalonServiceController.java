
package com.example.demo.Controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.example.demo.Model.SalonServiceEntity;
import com.example.demo.Service.SalonService;

@RestController
@RequestMapping("/api/salon-services")
@CrossOrigin(origins = "*")
public class SalonServiceController {

    SalonService ss;

    public SalonServiceController(SalonService ss) {
        this.ss = ss;
    }

    // POST - Add Salon Service
    @PostMapping
    public SalonServiceEntity addService(@RequestBody SalonServiceEntity s) {

        return ss.addService(s);
    }

    // GET - Get All Salon Services
    @GetMapping
    public List<SalonServiceEntity> getAllServices() {

        return ss.getAllServices();
    }

    // GET - Get Salon Service By ID
    @GetMapping("/{id}")
    public SalonServiceEntity getServiceById(@PathVariable Long id) {

        return ss.getServiceById(id);
    }

    // DELETE - Delete Salon Service
    @DeleteMapping("/{id}")
    public String deleteService(@PathVariable Long id) {

        return ss.deleteService(id);
    }

    // PUT - Update Salon Service
    @PutMapping("/{id}")
    public SalonServiceEntity updateService(
            @PathVariable Long id,
            @RequestBody SalonServiceEntity s) {

        return ss.updateService(id, s);
    }
}
