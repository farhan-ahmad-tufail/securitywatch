package com.securitywatch.controller;

import com.securitywatch.dto.ReplayStep;
import com.securitywatch.service.ReplayService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/replay")
public class ReplayController {

    private final ReplayService replayService;

    public ReplayController(ReplayService replayService) {
        this.replayService = replayService;
    }

    @GetMapping("/timeline")
    public List<ReplayStep> getTimeline(@RequestParam(required = false) String ip) {
        if (ip == null || ip.isEmpty()) {
            return replayService.getGlobalTimeline();
        }
        return replayService.getAttackTimeline(ip);
    }
}
